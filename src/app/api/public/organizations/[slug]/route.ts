import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    const organization = await prisma.organization.findUnique({
      where: { slug },
      include: {
        projects: {
          where: { status: "PUBLISHED" },
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            title: true,
            slug: true,
            city: true,
            priceFrom: true,
            priceTo: true,
            currency: true,
            status: true,
            projectType: true,
          },
        },
        _count: {
          select: { projects: true },
        },
      },
    });
    
    if (!organization) {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Organization not found" },
        { status: 404 }
      );
    }
    
    // Only show approved organizations publicly
    if (organization.verificationStatus !== "APPROVED") {
      return NextResponse.json(
        { type: "about:blank", title: "Not Found", status: 404, code: "NOT_FOUND", detail: "Organization not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json(organization);
  } catch (error) {
    console.error("GET /api/public/organizations/[slug] error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch organization" },
      { status: 500 }
    );
  }
}