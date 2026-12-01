import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateOrganizationSchema } from "@/lib/validations/organization";
import { requireAuth, getCurrentUser } from "@/lib/auth-utils";

async function checkOrgAccess(userId: string, organizationId: string, requireManagerRole = false) {
  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
  
  if (!membership) return null;
  if (requireManagerRole && membership.role !== "MANAGER") return null;
  return membership;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }
    
    const { id } = await params;
    
    // Check if user has access to this organization
    const membership = await checkOrgAccess(user.id, id);
    if (!membership) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Access denied" },
        { status: 403 }
      );
    }
    
    const organization = await prisma.organization.findUnique({
      where: { id },
      include: {
        memberships: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true, createdAt: true },
            },
          },
        },
        verificationDocuments: {
          orderBy: { createdAt: "desc" },
        },
        projects: {
          where: { status: { not: "DRAFT" } },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });
    
    if (!organization) {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Organization not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json(organization);
  } catch (error) {
    console.error("GET /api/organizations/[id] error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch organization" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const data = updateOrganizationSchema.parse(body);
    
    // Check if user is MANAGER of this organization
    const membership = await checkOrgAccess(user.id, id, true);
    if (!membership) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can update organization" },
        { status: 403 }
      );
    }
    
    // If slug is being updated, check uniqueness
    if (data.slug) {
      const existingSlug = await prisma.organization.findFirst({
        where: { slug: data.slug, NOT: { id } },
      });
      if (existingSlug) {
        return NextResponse.json(
          { type: "about:blank", title: "Conflict", status: 409, code: "SLUG_EXISTS", detail: "This slug is already taken" },
          { status: 409 }
        );
      }
    }
    
    const organization = await prisma.organization.update({
      where: { id },
      data,
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "UPDATE",
        entity: "Organization",
        entityId: id,
        payload: data,
      },
    });
    
    return NextResponse.json(organization);
  } catch (error) {
    console.error("PATCH /api/organizations/[id] error:", error);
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
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to update organization" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    
    // For MVP, allow any authenticated user to delete (will add Platform Admin check later)
    // Check if user is MANAGER of this organization
    const membership = await checkOrgAccess(user.id, id, true);
    if (!membership) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can delete organization" },
        { status: 403 }
      );
    }
    
    // Soft delete - just update status
    await prisma.organization.update({
      where: { id },
      data: { verificationStatus: "REJECTED" },
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "DELETE",
        entity: "Organization",
        entityId: id,
        payload: {},
      },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/organizations/[id] error:", error);
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to delete organization" },
      { status: 500 }
    );
  }
}