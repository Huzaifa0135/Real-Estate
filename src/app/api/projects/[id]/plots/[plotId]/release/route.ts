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

    // 1. Project access check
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
    if (plot.status !== "RESERVED") {
      return NextResponse.json({ error: "Plot is not reserved" }, { status: 409 });
    }

    // 3. Release
    const updatedPlot = await prisma.plot.update({
      where: { id: plotId },
      data: { status: "AVAILABLE" },
    });

    // 4. Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "RELEASE",
        entity: "Plot",
        entityId: plotId,
        payload: {},
      },
    });

    return NextResponse.json({
      message: "Plot released and available",
      plot: updatedPlot,
    });
  } catch (error) {
    console.error("Release error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}