import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { createProjectSchema, projectQuerySchema, CreateProjectInput, ProjectQueryInput } from "@/lib/services/projects";

async function getUserOrganizationIds(userId: string): Promise<string[]> {
  const memberships = await prisma.organizationMembership.findMany({
    where: { userId },
    select: { organizationId: true },
  });
  return memberships.map((m) => m.organizationId);
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());
    const query = projectQuerySchema.parse(queryParams) as ProjectQueryInput;

    const orgIds = await getUserOrganizationIds(user.id);
    if (orgIds.length === 0) {
      return NextResponse.json({ data: [], total: 0, page: 1, limit: query.limit, totalPages: 0 });
    }

    const where: Record<string, unknown> = {
      organizationId: { in: orgIds },
    };

    if (query.status) {
      where.status = query.status;
    }
    if (query.city) {
      where.city = { contains: query.city, mode: "insensitive" };
    }
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } },
      ];
    }

    const sortBy = query.sortBy || "createdAt";
    const sortOrder = query.sortOrder || "desc";

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        include: {
          _count: {
            select: {
              plots: true,
              documents: true,
              enquiries: true,
            },
          },
        },
      }),
      prisma.project.count({ where }),
    ]);

    return NextResponse.json({
      data: projects,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    });
  } catch (error) {
    console.error("GET /api/projects error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = createProjectSchema.parse(body) as CreateProjectInput;

    const orgIds = await getUserOrganizationIds(user.id);
    if (orgIds.length === 0) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "You must be a member of an organization to create projects" },
        { status: 403 }
      );
    }

    const membership = await prisma.organizationMembership.findFirst({
      where: {
        userId: user.id,
        organizationId: { in: orgIds },
        role: "MANAGER",
      },
    });

    if (!membership) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can create projects" },
        { status: 403 }
      );
    }

    const organizationId = membership.organizationId;

    const existingProjects = await prisma.project.findMany({
      where: { organizationId },
      select: { slug: true },
    });
    const existingSlugs = existingProjects.map((p) => p.slug);

    const { generateSlug, calculateExpiryDate } = await import("@/lib/services/projects");
    const slug = generateSlug(data.title, existingSlugs);

    const project = await prisma.project.create({
      data: {
        organizationId,
        title: data.title,
        slug,
        description: data.description,
        city: data.city,
        area: data.area,
        address: data.address,
        projectType: data.projectType,
        priceFrom: data.priceFrom ? data.priceFrom : null,
        priceTo: data.priceTo ? data.priceTo : null,
        informationSource: data.informationSource,
        launchDate: data.launchDate ? new Date(data.launchDate) : null,
        completionDate: data.completionDate ? new Date(data.completionDate) : null,
        installmentAvailable: data.installmentAvailable,
        status: "DRAFT",
        createdById: user.id,
        expiresAt: calculateExpiryDate(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "CREATE",
        entity: "Project",
        entityId: project.id,
        payload: data,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to create project" },
      { status: 500 }
    );
  }
}