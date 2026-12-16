import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { z } from "zod";

const createPlotSchema = z.object({
  plotNumber: z.string().min(1, "Plot number is required").max(50),
  size: z.string().optional(),
  price: z.number().positive("Price must be positive").optional(),
  status: z.enum(["AVAILABLE", "RESERVED", "BOOKED", "SOLD", "HOLD", "UNDER_DISPUTE"]).default("AVAILABLE"),
});

async function checkProjectAccess(
  userId: string,
  projectId: string,
  requireManagerOrStaff = true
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

  if (requireManagerOrStaff && membership.role !== "MANAGER" && membership.role !== "STAFF") {
    return null;
  }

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

    const access = await checkProjectAccess(user.id, id, false);
    if (!access) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Access denied" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = { projectId: id };
    if (status) where.status = status;

    const [plots, total] = await Promise.all([
      prisma.plot.findMany({
        where,
        orderBy: { plotNumber: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.plot.count({ where }),
    ]);

    return NextResponse.json({
      data: plots,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/projects/[id]/plots error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch plots" },
      { status: 500 }
    );
  }
}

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

    const access = await checkProjectAccess(user.id, id, true);
    if (!access) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers and staff can create plots" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const data = createPlotSchema.parse(body);

    const existingPlot = await prisma.plot.findFirst({
      where: { projectId: id, plotNumber: data.plotNumber },
    });

    if (existingPlot) {
      return NextResponse.json(
        { type: "about:blank", title: "Conflict", status: 409, code: "PLOT_EXISTS", detail: "Plot number already exists in this project" },
        { status: 409 }
      );
    }

    const plot = await prisma.plot.create({
      data: {
        projectId: id,
        plotNumber: data.plotNumber,
        size: data.size || null,
        price: data.price || null,
        status: data.status,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "CREATE",
        entity: "Plot",
        entityId: plot.id,
        payload: data,
      },
    });

    return NextResponse.json(plot, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects/[id]/plots error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to create plot" },
      { status: 500 }
    );
  }
}