import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: projectId } = await params;

    // Project access check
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
    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Counts by status
    const counts = await prisma.plot.groupBy({
      by: ["status"],
      where: { projectId },
      _count: { status: true },
    });

    const summary = {
      AVAILABLE: 0,
      RESERVED: 0,
      SOLD: 0,
      HOLD: 0,
    };

    counts.forEach((c) => {
      summary[c.status] = c._count.status;
    });

    return NextResponse.json({ projectId, summary });
  } catch (error) {
    console.error("Availability error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}