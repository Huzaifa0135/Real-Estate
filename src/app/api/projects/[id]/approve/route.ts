import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/auth-utils";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requirePlatformAdmin();

    const { id } = await params;
    const body = await request.json();
    const { action, notes } = body;

    if (!action || !["APPROVE", "REJECT"].includes(action)) {
      return NextResponse.json(
        {
          type: "about:blank",
          title: "Bad Request",
          status: 400,
          code: "INVALID_ACTION",
          detail: "Action must be APPROVE or REJECT",
        },
        { status: 400 }
      );
    }

    const project = await prisma.project.findUnique({
      where: { id },
      select: { id: true, organizationId: true, status: true, title: true },
    });

    if (!project) {
      return NextResponse.json(
        {
          type: "about:blank",
          title: "Not Found",
          status: 404,
          code: "NOT_FOUND",
          detail: "Project not found",
        },
        { status: 404 }
      );
    }

    if (project.status !== "PENDING_REVIEW") {
      return NextResponse.json(
        {
          type: "about:blank",
          title: "Bad Request",
          status: 400,
          code: "INVALID_STATE",
          detail: "Only projects in PENDING_REVIEW can be approved or rejected",
        },
        { status: 400 }
      );
    }

    const newStatus = action === "APPROVE" ? "PUBLISHED" : "REJECTED";

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        status: newStatus,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: action === "APPROVE" ? "APPROVE" : "REJECT",
        entity: "Project",
        entityId: id,
        payload: {
          action,
          notes: notes ?? null,
          previousStatus: project.status,
        },
      },
    });

    return NextResponse.json(updatedProject);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        {
          type: "about:blank",
          title: "Unauthorized",
          status: 401,
          code: "UNAUTHORIZED",
          detail: "Authentication required",
        },
        { status: 401 }
      );
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        {
          type: "about:blank",
          title: "Forbidden",
          status: 403,
          code: "FORBIDDEN",
          detail: "Only platform admins can approve or reject projects",
        },
        { status: 403 }
      );
    }

    console.error("POST /api/projects/[id]/approve error:", error);
    return NextResponse.json(
      {
        type: "about:blank",
        title: "Internal server error",
        status: 500,
        code: "INTERNAL_ERROR",
        detail: "Failed to process approval",
      },
      { status: 500 }
    );
  }
}