import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOrganizationSchema, organizationQuerySchema } from "@/lib/validations/organization";
import { requireAuth } from "@/lib/auth-utils";
import { OrganizationRole } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = organizationQuerySchema.parse(Object.fromEntries(searchParams));
    
    const { page, limit, type, verified, city, search } = query;
    const skip = (page - 1) * limit;
    
    const where: Record<string, unknown> = {};
    
    if (type) where.type = type;
    if (verified !== undefined) where.verificationStatus = verified ? "APPROVED" : { not: "APPROVED" };
    if (city) where.city = { contains: city, mode: "insensitive" };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    
    // Only show approved organizations to public
    where.verificationStatus = "APPROVED";
    
    const [organizations, total] = await Promise.all([
      prisma.organization.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { projects: true },
          },
        },
      }),
      prisma.organization.count({ where }),
    ]);
    
    return NextResponse.json({
      data: organizations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/organizations error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch organizations" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const data = createOrganizationSchema.parse(body);
    
    // Check if slug is already taken
    const existingSlug = await prisma.organization.findUnique({
      where: { slug: data.slug },
    });
    
    if (existingSlug) {
      return NextResponse.json(
        { type: "about:blank", title: "Conflict", status: 409, code: "SLUG_EXISTS", detail: "This slug is already taken" },
        { status: 409 }
      );
    }
    
    // Create organization and make user a MANAGER
    const organization = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          ...data,
          verificationStatus: "PENDING",
        },
      });
      
      await tx.organizationMembership.create({
        data: {
          organizationId: org.id,
          userId: user.id,
          role: OrganizationRole.MANAGER,
        },
      });
      
      return org;
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "CREATE",
        entity: "Organization",
        entityId: organization.id,
        payload: { name: organization.name, slug: organization.slug },
      },
    });
    
    return NextResponse.json(organization, { status: 201 });
  } catch (error) {
    console.error("POST /api/organizations error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to create organization" },
      { status: 500 }
    );
  }
}