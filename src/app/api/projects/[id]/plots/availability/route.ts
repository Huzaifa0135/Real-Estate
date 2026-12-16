import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import type { PlotStatus } from "@prisma/client";

function problem(title: string, status: number, code: string, detail: string) {
  return NextResponse.json({ type: "about:blank", title, status, code, detail }, { status });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return problem("Unauthorized", 401, "UNAUTHORIZED", "Authentication required");

    const { id: projectId } = await params;

    // Project access check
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
    if (!membership) return problem("Forbidden", 403, "FORBIDDEN", "Access denied");

    // Counts by status
    const counts = await prisma.plot.groupBy({
      by: ["status"],
      where: { projectId },
      _count: { status: true },
    });

    const summary: Record<PlotStatus, number> = {
      AVAILABLE: 0,
      RESERVED: 0,
      BOOKED: 0,
      SOLD: 0,
      HOLD: 0,
      UNDER_DISPUTE: 0,
    };

    counts.forEach((c) => {
      summary[c.status] = c._count.status;
    });

    return NextResponse.json({ projectId, summary });
  } catch (error) {
    console.error("Availability error:", error);
    return problem("Internal server error", 500, "INTERNAL_ERROR", "Failed to fetch availability");
  }
}