import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { z } from "zod";

const updatePlotSchema = z.object({
  plotNumber: z.string().min(1).max(50).optional(),
  size: z.string().optional(),
  price: z.number().positive("Price must be positive").optional(),
  status: z.enum(["AVAILABLE", "RESERVED", "SOLD", "HOLD"]).optional(),
});

async function checkProjectAccess(
  userId: string,
  projectId: string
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

  if (membership.role !== "MANAGER" && membership.role !== "STAFF") {
    return null;
  }

  return { project, membership };
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; plotId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }

    const { id, plotId } = await params;

    const access = await checkProjectAccess(user.id, id);
    if (!access) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers and staff can update plots" },
        { status: 403 }
      );
    }

    const plot = await prisma.plot.findUnique({
      where: { id: plotId },
      select: { id: true, projectId: true },
    });

    if (!plot) {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Plot not found" },
        { status: 404 }
      );
    }

    if (plot.projectId !== id) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Plot does not belong to this project" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const data = updatePlotSchema.parse(body);

    const updatedPlot = await prisma.plot.update({
      where: { id: plotId },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "UPDATE",
        entity: "Plot",
        entityId: plotId,
        payload: data,
      },
    });

    return NextResponse.json(updatedPlot);
  } catch (error) {
    console.error("PATCH /api/projects/[id]/plots/[plotId] error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to update plot" },
      { status: 500 }
    );
  }
}