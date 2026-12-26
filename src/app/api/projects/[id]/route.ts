import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { updateProjectSchema, UpdateProjectInput } from "@/lib/services/projects";
import { Prisma } from "@prisma/client";

async function checkProjectAccess(
  userId: string,
  projectId: string,
  requireManager = false
): Promise<{ project: { id: string; organizationId: string }; membership: { role: string } } | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, organizationId: true },
  });

  if (!project) return null;

  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId: project.organizationId, userId },
    },
    select: { role: true },
  });

  if (!membership) return null;

  if (requireManager && membership.role !== "MANAGER") return null;

  return { project, membership };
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

    const access = await checkProjectAccess(user.id, id);
    if (!access) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Access denied" },
        { status: 403 }
      );
    }

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        organization: {
          select: { id: true, name: true, slug: true, city: true },
        },
        plots: {
          select: { id: true, plotNumber: true, size: true, price: true, status: true },
          orderBy: { plotNumber: "asc" },
        },
        documents: {
          where: { deletedAt: null },
          select: {
            id: true,
            title: true,
            type: true,
            status: true,
            description: true,
            expiryDate: true,
            createdAt: true,
            currentVersion: {
              select: { fileName: true, fileSize: true, mimeType: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { plots: true, documents: true, enquiries: true },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Project not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error("GET /api/projects/[id] error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

export async function PATCH(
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
    const body = await request.json();
    const data = updateProjectSchema.parse(body) as UpdateProjectInput;

    const access = await checkProjectAccess(user.id, id, true);
    if (!access) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can update projects" },
        { status: 403 }
      );
    }

    const { organizationId } = access.project;

    let slug: string | undefined;
    if (data.title) {
      const existingSlugs = await prisma.project.findMany({
        where: { organizationId, NOT: { id } },
        select: { slug: true },
      });
      const slugs = existingSlugs.map((p) => p.slug);
      const { generateSlug } = await import("@/lib/services/projects");
      slug = generateSlug(data.title, slugs);
    }

    const updateData = Object.fromEntries(
      Object.entries(data).filter(([key]) => !["organizationId", "createdById", "expiresAt"].includes(key))
    ) as Record<string, unknown>;

    if (slug) {
      updateData.slug = slug;
    }

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "UPDATE",
        entity: "Project",
        entityId: id,
        payload: updateData as Prisma.JsonObject,
      },
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error("PATCH /api/projects/[id] error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const access = await checkProjectAccess(user.id, id, true);
    if (!access) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can archive projects" },
        { status: 403 }
      );
    }

    const project = await prisma.project.update({
      where: { id },
      data: { status: "SOLD" },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "ARCHIVE",
        entity: "Project",
        entityId: id,
        payload: { previousStatus: project.status },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to archive project" },
      { status: 500 }
    );
  }
}