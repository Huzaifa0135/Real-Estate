import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { z } from "zod";

// Ek plot ka schema (CSV se aane wala data)
const bulkPlotSchema = z.object({
  plotNumber: z.string().min(1),
  size: z.string().optional(),
  price: z.number().positive().optional(),
});

const bulkImportSchema = z.array(bulkPlotSchema);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id: projectId } = await params;

    // Check karein ke user is project ka manager hai ya nahi
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { organizationId: true },
    });
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId: project.organizationId, userId: user.id },
      },
    });
    if (!membership || (membership.role !== "MANAGER" && membership.role !== "STAFF")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Request se data lein
    const body = await request.json();
    const parsed = bulkImportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data format", details: parsed.error }, { status: 422 });
    }

    // Bulk Insert
    const result = await prisma.plot.createMany({
      data: parsed.data.map((plot) => ({
        projectId,
        plotNumber: plot.plotNumber,
        size: plot.size,
        price: plot.price,
        status: "AVAILABLE", // By default available
      })),
      skipDuplicates: true, // Agar plot number pehle se hai to skip kar dega
    });

    return NextResponse.json({ message: "Bulk import successful", count: result.count }, { status: 201 });
  } catch (error) {
    console.error("Bulk Import Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}