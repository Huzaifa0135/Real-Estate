import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { submitVerificationSchema, reviewVerificationSchema } from "@/lib/validations/organization";
import { requireAuth, getCurrentUser } from "@/lib/auth-utils";
import { VerificationStatus } from "@prisma/client";

async function checkManagerAccess(userId: string, organizationId: string) {
  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
  return membership?.role === "MANAGER";
}

async function checkOrgAccess(userId: string, organizationId: string) {
  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
  return !!membership;
}

async function isPlatformAdmin(userId: string) {
  // For MVP, we'll check if user has a specific admin flag
  // In production, you'd have a role field on User or a separate admin table
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });
  // For testing, allow specific email to be admin
  return user?.email === "admin@easyproperty.com";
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
    
    // Check if user has access to this organization
    const hasAccess = await checkOrgAccess(user.id, id);
    const isAdmin = await isPlatformAdmin(user.id);
    if (!hasAccess && !isAdmin) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Access denied" },
        { status: 403 }
      );
    }
    
    const organization = await prisma.organization.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        verificationStatus: true,
        verificationExpiresAt: true,
        verificationDocuments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });
    
    if (!organization) {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Organization not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json(organization);
  } catch (error) {
    console.error("GET /api/organizations/[id]/verify error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch verification status" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const data = submitVerificationSchema.parse(body);
    
    // Check if user is MANAGER of this organization
    const isManager = await checkManagerAccess(user.id, id);
    if (!isManager) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can submit for verification" },
        { status: 403 }
      );
    }
    
    const organization = await prisma.organization.findUnique({
      where: { id },
    });
    
    if (!organization) {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Organization not found" },
        { status: 404 }
      );
    }
    
    if (organization.verificationStatus === "APPROVED") {
      return NextResponse.json(
        { type: "about:blank", title: "Conflict", status: 409, code: "ALREADY_VERIFIED", detail: "Organization is already verified" },
        { status: 409 }
      );
    }
    
    // Create verification documents and update status
    await prisma.$transaction(async (tx) => {
      // Create verification documents
      for (const doc of data.documents) {
        await tx.verificationDocument.create({
          data: {
            organizationId: id,
            name: doc.name,
            fileUrl: doc.fileUrl,
            fileType: doc.fileType,
            fileSize: doc.fileSize,
          },
        });
      }
      
      // Update organization status
      await tx.organization.update({
        where: { id },
        data: { verificationStatus: "PENDING" },
      });
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "SUBMIT_VERIFICATION",
        entity: "Organization",
        entityId: id,
        payload: { documents: data.documents.length },
      },
    });
    
    // TODO: Send email notification to admins
    console.log(`Verification submitted for organization ${id}`);
    
    return NextResponse.json({ success: true, message: "Verification submitted successfully" });
  } catch (error) {
    console.error("POST /api/organizations/[id]/verify error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to submit verification" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const data = reviewVerificationSchema.parse(body);
    
    // Check if user is Platform Admin
    const isAdmin = await isPlatformAdmin(user.id);
    if (!isAdmin) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only platform admins can review verification" },
        { status: 403 }
      );
    }
    
    const organization = await prisma.organization.findUnique({
      where: { id },
    });
    
    if (!organization) {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Organization not found" },
        { status: 404 }
      );
    }
    
    const newStatus = data.action === "APPROVE" ? "APPROVED" : "REJECTED";
    const expiresAt = data.action === "APPROVE" && data.expiresInDays
      ? new Date(Date.now() + data.expiresInDays * 24 * 60 * 60 * 1000)
      : null;
    
    await prisma.organization.update({
      where: { id },
      data: {
        verificationStatus: newStatus as VerificationStatus,
        verificationExpiresAt: expiresAt,
      },
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: data.action === "APPROVE" ? "APPROVE_VERIFICATION" : "REJECT_VERIFICATION",
        entity: "Organization",
        entityId: id,
        payload: { notes: data.notes, expiresInDays: data.expiresInDays },
      },
    });
    
    // TODO: Send email notification to organization
    console.log(`Verification ${data.action.toLowerCase()} for organization ${id}`);
    
    return NextResponse.json({ success: true, message: `Verification ${data.action.toLowerCase()} successfully` });
  } catch (error) {
    console.error("PATCH /api/organizations/[id]/verify error:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { type: "about:blank", title: "Validation failed", status: 422, code: "VALIDATION_ERROR", detail: error.message },
        { status: 422 }
      );
    }
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to review verification" },
      { status: 500 }
    );
  }
}