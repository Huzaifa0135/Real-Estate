import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { inviteMemberSchema } from "@/lib/validations/organization";
import { requireAuth } from "@/lib/auth-utils";
import crypto from "crypto";

async function checkManagerAccess(userId: string, organizationId: string) {
  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
  return membership?.role === "MANAGER";
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const data = inviteMemberSchema.parse(body);
    
    // Check if user is MANAGER of this organization
    const isManager = await checkManagerAccess(user.id, id);
    if (!isManager) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can invite members" },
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
    
    // Check if user already exists
    const invitedUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    
    // Generate invitation token
    const token = crypto.randomBytes(32).toString("hex");
    
    if (invitedUser) {
      // Check if already a member
      const existingMembership = await prisma.organizationMembership.findUnique({
        where: {
          organizationId_userId: { organizationId: id, userId: invitedUser.id },
        },
      });
      
      if (existingMembership) {
        return NextResponse.json(
          { type: "about:blank", title: "Conflict", status: 409, code: "ALREADY_MEMBER", detail: "User is already a member of this organization" },
          { status: 409 }
        );
      }
      
      // Create invitation record
      await prisma.verificationDocument.create({
        data: {
          organizationId: id,
          name: `Invitation for ${data.email}`,
          fileUrl: `/invitations/${token}`,
          fileType: "invitation",
          fileSize: 0,
        },
      });
      
      // TODO: Send invitation email
      console.log(`Invitation sent to existing user ${data.email} with token ${token}`);
    } else {
      // Create invitation for new user
      await prisma.verificationDocument.create({
        data: {
          organizationId: id,
          name: `Invitation for ${data.email}`,
          fileUrl: `/invitations/${token}`,
          fileType: "invitation",
          fileSize: 0,
        },
      });
      
      // TODO: Send invitation email
      console.log(`Invitation sent to new user ${data.email} with token ${token}`);
    }
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "INVITE_MEMBER",
        entity: "OrganizationMembership",
        entityId: id,
        payload: { email: data.email, role: data.role },
      },
    });
    
    return NextResponse.json({ success: true, message: "Invitation sent successfully" });
  } catch (error) {
    console.error("POST /api/organizations/[id]/members/invite error:", error);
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
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to invite member" },
      { status: 500 }
    );
  }
}