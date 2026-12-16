import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";

function problem(title: string, status: number, code: string, detail: string) {
  return NextResponse.json({ type: "about:blank", title, status, code, detail }, { status });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; plotId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return problem("Unauthorized", 401, "UNAUTHORIZED", "Authentication required");

    const { id: projectId, plotId } = await params;

    // 1. Project access check (Manager/Staff)
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { organizationId: true },
    });
    if (!project) return problem("Not Found", 404, "NOT_FOUND", "Project not found");

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId: project.organizationId, userId: user.id },
      },
    });
    if (!membership || (membership.role !== "MANAGER" && membership.role !== "STAFF")) {
      return problem("Forbidden", 403, "FORBIDDEN", "Only managers and staff can reserve plots");
    }

    // 2. Plot check — must exist and belong to this project
    const plot = await prisma.plot.findUnique({
      where: { id: plotId },
      select: { status: true, projectId: true },
    });
    if (!plot) return problem("Not Found", 404, "NOT_FOUND", "Plot not found");
    if (plot.projectId !== projectId) {
      return problem("Forbidden", 403, "FORBIDDEN", "Plot does not belong to this project");
    }
    if (plot.status !== "AVAILABLE") {
      return problem("Conflict", 409, "PLOT_NOT_AVAILABLE", "Plot is not available");
    }

    // 3. Reserve for 48 hours
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 48);

    const updatedPlot = await prisma.plot.update({
      where: { id: plotId },
      data: { status: "RESERVED" },
    });

    // 4. Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "RESERVE",
        entity: "Plot",
        entityId: plotId,
        payload: { expiresAt: expiresAt.toISOString() },
      },
    });

    return NextResponse.json({
      message: "Plot reserved for 48 hours",
      expiresAt,
      plot: updatedPlot,
    });
  } catch (error) {
    console.error("Reserve error:", error);
    return problem("Internal server error", 500, "INTERNAL_ERROR", "Failed to reserve plot");
  }
}
