import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";

async function checkOrgAccess(userId: string, organizationId: string) {
  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
  return !!membership;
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
    if (!hasAccess) {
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