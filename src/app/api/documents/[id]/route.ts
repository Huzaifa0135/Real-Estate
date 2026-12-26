import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";

// PATCH /api/documents/[id]
// Body: { action: "SUBMIT" | "APPROVE" | "REJECT", notes?: string }
// SUBMIT: organization member sends a DRAFT/REJECTED document for review.
// APPROVE / REJECT: platform admin only. REJECT requires notes (reason).
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const action = body.action as string;
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    if (!["SUBMIT", "APPROVE", "REJECT"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 422 });
    }
    if (action === "REJECT" && !notes) {
      return NextResponse.json(
        { error: "Rejection reason is required" },
        { status: 422 }
      );
    }

    const document = await prisma.document.findUnique({
      where: { id },
      include: { project: { select: { organizationId: true } } },
    });
    if (!document || document.deletedAt) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const isAdmin = user.role === "PLATFORM_ADMIN";
    const isMember = user.memberships.some(
      (m) => m.organizationId === document.project.organizationId
    );

    let status: "SUBMITTED" | "VERIFIED" | "REJECTED";
    if (action === "SUBMIT") {
      if (!isMember && !isAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (!["DRAFT", "REJECTED"].includes(document.status)) {
        return NextResponse.json(
          { error: `Cannot submit a document with status ${document.status}` },
          { status: 422 }
        );
      }
      status = "SUBMITTED";
    } else {
      if (!isAdmin) {
        return NextResponse.json(
          { error: "Only platform admin can review documents" },
          { status: 403 }
        );
      }
      if (!["SUBMITTED", "IN_REVIEW"].includes(document.status)) {
        return NextResponse.json(
          { error: `Cannot review a document with status ${document.status}` },
          { status: 422 }
        );
      }
      status = action === "APPROVE" ? "VERIFIED" : "REJECTED";
    }

    const updated = await prisma.$transaction(async (tx) => {
      const doc = await tx.document.update({
        where: { id },
        data: {
          status,
          verifiedAt: status === "VERIFIED" ? new Date() : null,
          verifiedBy: status === "VERIFIED" ? user.id : null,
          rejectionReason: status === "REJECTED" ? notes : null,
        },
      });
      await tx.documentVerificationLog.create({
        data: {
          documentId: id,
          action,
          actorId: user.id,
          notes: notes || null,
        },
      });
      return doc;
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/documents/[id] error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
