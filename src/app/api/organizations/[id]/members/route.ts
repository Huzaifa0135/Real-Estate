import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";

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
    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId: id, userId: user.id },
      },
    });
    
    if (!membership) {
      return NextResponse.json(
        { type: "about:blank", title: "Forbidden", status: 403, code: "FORBIDDEN", detail: "Access denied" },
        { status: 403 }
      );
    }
    
    const members = await prisma.organizationMembership.findMany({
      where: { organizationId: id },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true, createdAt: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });
    
    return NextResponse.json(members);
  } catch (error) {
    console.error("GET /api/organizations/[id]/members error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch members" },
      { status: 500 }
    );
  }
}