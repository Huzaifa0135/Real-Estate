import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { validateFile } from "@/lib/upload/validate";
import { saveFile } from "@/lib/upload/storage";
import { extractMetadata } from "@/lib/upload/metadata";
import { createDocumentSchema } from "@/features/documents/validation";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const metadata = createDocumentSchema.safeParse({
      projectId: formData.get("projectId"),
      plotId: formData.get("plotId") || undefined,
      type: formData.get("type"),
      title: formData.get("title"),
      description: formData.get("description") || undefined,
    });

    if (!metadata.success) {
      return NextResponse.json(
        { error: "Invalid metadata", details: metadata.error.issues },
        { status: 422 }
      );
    }

    // Org authorization
    const project = await prisma.project.findUnique({
      where: { id: metadata.data.projectId },
      select: { organizationId: true },
    });
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: {
          organizationId: project.organizationId,
          userId: user.id,
        },
      },
    });
    if (!membership) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    // File validation
    const buffer = Buffer.from(await file.arrayBuffer());
    const validation = validateFile(buffer, file.type);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 422 });
    }

    // Extract metadata
    const fileMetadata = await extractMetadata(buffer, file.type);

    // Save file
    const documentId = crypto.randomUUID();
    const storageKey = `orgs/${project.organizationId}/documents/${documentId}/v1/${file.name}`;
    await saveFile(buffer, storageKey);

    // Create Document + Version in transaction
    const result = await prisma.$transaction(async (tx) => {
      const doc = await tx.document.create({
        data: {
          id: documentId,
          projectId: metadata.data.projectId,
          plotId: metadata.data.plotId,
          type: metadata.data.type,
          title: metadata.data.title,
          description: metadata.data.description,
          status: "DRAFT",
          createdById: user.id,
        },
      });

      const version = await tx.documentVersion.create({
        data: {
          documentId: doc.id,
          version: 1,
          fileName: file.name,
          fileSize: buffer.length,
          mimeType: file.type,
          storageKey,
          metadata: fileMetadata as Prisma.InputJsonValue,
          uploadedById: user.id,
        },
      });

      await tx.document.update({
        where: { id: doc.id },
        data: { currentVersionId: version.id },
      });

      return { doc, version };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Document upload error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
// GET /api/documents — platform admin review queue.
// Returns documents waiting for review (SUBMITTED or IN_REVIEW).
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "PLATFORM_ADMIN") {
      return NextResponse.json(
        { error: "Only platform admin can view the review queue" },
        { status: 403 }
      );
    }

    const documents = await prisma.document.findMany({
      where: { status: { in: ["SUBMITTED", "IN_REVIEW"] }, deletedAt: null },
      select: {
        id: true,
        title: true,
        type: true,
        status: true,
        description: true,
        createdAt: true,
        project: {
          select: {
            id: true,
            title: true,
            organization: { select: { name: true } },
          },
        },
        currentVersion: {
          select: { fileName: true, fileSize: true, mimeType: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(documents);
  } catch (error) {
    console.error("GET /api/documents error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}