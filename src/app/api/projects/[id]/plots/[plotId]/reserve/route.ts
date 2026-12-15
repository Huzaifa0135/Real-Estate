import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; plotId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: projectId, plotId } = await params;

    // 1. Project access check (Manager/Staff)
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { organizationId: true },
    });
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId: project.organizationId, userId: user.id },
      },
    });
    if (!membership || (membership.role !== "MANAGER" && membership.role !== "STAFF")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Plot check
    const plot = await prisma.plot.findUnique({
      where: { id: plotId },
      select: { status: true, projectId: true },
    });
    if (!plot) {
      return NextResponse.json({ error: "Plot not found" }, { status: 404 });
    }
    if (plot.status !== "AVAILABLE") {
      return NextResponse.json({ error: "Plot is not available" }, { status: 409 });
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
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}