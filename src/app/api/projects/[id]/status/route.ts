import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { validateTransition, PublicationStatus } from "@/lib/services/projects";

export async function POST(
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
    const { status: newStatus } = body;

    if (!newStatus || !Object.values(PublicationStatus).includes(newStatus)) {
      return NextResponse.json(
        { type: "about:blank", title: "Bad Request", status: 400, code: "INVALID_STATUS", detail: "Invalid status value" },
        { status: 400 }
      );
    }

    const project = await prisma.project.findUnique({
      where: { id },
      select: { id: true, organizationId: true, status: true },
    });

    if (!project) {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Project not found" },
        { status: 404 }
      );
    }

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId: project.organizationId, userId: user.id },
      },
    });

    if (!membership || membership.role !== "MANAGER") {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can change project status" },
        { status: 403 }
      );
    }

    const currentStatus = project.status as PublicationStatus;
    const targetStatus = newStatus as PublicationStatus;

    const { valid, allowed } = validateTransition(currentStatus, targetStatus);
    if (!valid) {
      return NextResponse.json(
        {
          type: "about:blank",
          title: "Bad Request",
          status: 400,
          code: "INVALID_TRANSITION",
          detail: `Invalid status transition from ${currentStatus} to ${targetStatus}. Allowed: ${allowed.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: { status: targetStatus },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "STATUS_CHANGE",
        entity: "Project",
        entityId: id,
        payload: { from: currentStatus, to: targetStatus },
      },
    });

    return NextResponse.json(updatedProject);
  } catch (error) {
    console.error("POST /api/projects/[id]/status error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to change project status" },
      { status: 500 }
    );
  }
}