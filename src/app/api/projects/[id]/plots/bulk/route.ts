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

function problem(title: string, status: number, code: string, detail: string) {
  return NextResponse.json({ type: "about:blank", title, status, code, detail }, { status });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return problem("Unauthorized", 401, "UNAUTHORIZED", "Authentication required");

    const { id: projectId } = await params;

    // Check karein ke user is project ka manager hai ya nahi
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
      return problem("Forbidden", 403, "FORBIDDEN", "Only managers and staff can import plots");
    }

    // Request se data lein
    const body = await request.json();
    const parsed = bulkImportSchema.safeParse(body);

    if (!parsed.success) {
      return problem("Validation failed", 422, "VALIDATION_ERROR", parsed.error.message);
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

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "BULK_IMPORT_PLOTS",
        entity: "Project",
        entityId: projectId,
        payload: {
          submitted: parsed.data.length,
          imported: result.count,
          skippedDuplicates: parsed.data.length - result.count,
        },
      },
    });

    return NextResponse.json({ message: "Bulk import successful", count: result.count }, { status: 201 });
  } catch (error) {
    console.error("Bulk Import Error:", error);
    return problem("Internal server error", 500, "INTERNAL_ERROR", "Failed to import plots");
  }
}
