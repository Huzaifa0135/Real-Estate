import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateMemberRoleSchema } from "@/lib/validations/organization";
import { requireAuth } from "@/lib/auth-utils";

async function checkManagerAccess(userId: string, organizationId: string) {
  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
  return membership?.role === "MANAGER";
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const user = await requireAuth();
    const { id, userId } = await params;
    const body = await request.json();
    const data = updateMemberRoleSchema.parse(body);
    
    // Check if user is MANAGER of this organization
    const isManager = await checkManagerAccess(user.id, id);
    if (!isManager) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can update member roles" },
        { status: 403 }
      );
    }
    
    // Prevent demoting the last manager
    if (data.role === "STAFF") {
      const managerCount = await prisma.organizationMembership.count({
        where: { organizationId: id, role: "MANAGER" },
      });
      
      const targetMembership = await prisma.organizationMembership.findUnique({
        where: { organizationId_userId: { organizationId: id, userId } },
      });
      
      if (managerCount <= 1 && targetMembership?.role === "MANAGER") {
        return NextResponse.json(
          { type: "about:blank", title: "Conflict", status: 409, code: "LAST_MANAGER", detail: "Cannot demote the last manager" },
          { status: 409 }
        );
      }
    }
    
    const membership = await prisma.organizationMembership.update({
      where: { organizationId_userId: { organizationId: id, userId } },
      data: { role: data.role },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "UPDATE_MEMBER_ROLE",
        entity: "OrganizationMembership",
        entityId: membership.id,
        payload: { role: data.role, targetUserId: userId },
      },
    });
    
    return NextResponse.json(membership);
  } catch (error) {
    console.error("PATCH /api/organizations/[id]/members/[userId] error:", error);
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
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to update member role" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const user = await requireAuth();
    const { id, userId } = await params;
    
    // Check if user is MANAGER of this organization
    const isManager = await checkManagerAccess(user.id, id);
    if (!isManager) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Only managers can remove members" },
        { status: 403 }
      );
    }
    
    // Prevent removing the last manager
    const managerCount = await prisma.organizationMembership.count({
      where: { organizationId: id, role: "MANAGER" },
    });
    
    const targetMembership = await prisma.organizationMembership.findUnique({
      where: { organizationId_userId: { organizationId: id, userId } },
    });
    
    if (managerCount <= 1 && targetMembership?.role === "MANAGER") {
      return NextResponse.json(
        { type: "about:blank", title: "Conflict", status: 409, code: "LAST_MANAGER", detail: "Cannot remove the last manager" },
        { status: 409 }
      );
    }
    
    // Prevent self-removal (manager removing themselves)
    if (userId === user.id) {
      return NextResponse.json(
        { type: "about:blank", title: "Conflict", status: 409, code: "SELF_REMOVE", detail: "You cannot remove yourself" },
        { status: 409 }
      );
    }
    
    await prisma.organizationMembership.delete({
      where: { organizationId_userId: { organizationId: id, userId } },
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "REMOVE_MEMBER",
        entity: "OrganizationMembership",
        entityId: `${id}:${userId}`,
        payload: { targetUserId: userId },
      },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/organizations/[id]/members/[userId] error:", error);
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to remove member" },
      { status: 500 }
    );
  }
}