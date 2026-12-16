import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";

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

    // Organization-level authorization: membership in the project's org is required
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { organizationId: true },
    });
    if (!project) return problem("Not Found", 404, "NOT_FOUND", "Project not found");

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId: project.organizationId, userId: user.id },
      },
      select: { role: true },
    });
    if (!membership) return problem("Forbidden", 403, "FORBIDDEN", "Access denied");

    const plots = await prisma.plot.findMany({
      where: { projectId },
      select: {
        id: true,
        plotNumber: true,
        status: true,
        size: true,
        price: true,
      },
      orderBy: { plotNumber: "asc" },
    });

    // Group plots by first character of plotNumber (as a proxy for block/sector)
    // For proper implementation, add block and sector fields to Plot model
    const grid = plots.reduce<Record<string, typeof plots>>((acc, plot) => {
      const block = plot.plotNumber.charAt(0).toUpperCase();
      if (!acc[block]) acc[block] = [];
      acc[block].push(plot);
      return acc;
    }, {});

    return NextResponse.json({ grid, total: plots.length });
  } catch (error) {
    console.error("Heatmap error:", error);
    return problem("Internal server error", 500, "INTERNAL_ERROR", "Failed to fetch heatmap data");
  }
}
