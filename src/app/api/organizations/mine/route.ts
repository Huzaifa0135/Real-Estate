import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";

// Returns the logged-in user's organization (first membership, MANAGER first),
// or { organization: null } when the user has no organization yet.
// Used by the settings page and the create-organization page.
export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json(
                { type: "about:blank", title: "Unauthorized", status: 401, code: "UNAUTHORIZED", detail: "Authentication required" },
                { status: 401 }
            );
        }

        const membership = await prisma.organizationMembership.findFirst({
            where: { userId: user.id },
            orderBy: [{ role: "asc" }, { createdAt: "asc" }],
            include: { organization: true },
        });

        if (!membership) {
            return NextResponse.json({
                organization: null,
                membership: null,
                user: { id: user.id, name: user.name, email: user.email },
            });
        }

        return NextResponse.json({
            organization: membership.organization,
            membership: { id: membership.id, role: membership.role },
            user: { id: user.id, name: user.name, email: user.email },
        });
    } catch (error) {
        console.error("GET /api/organizations/mine error:", error);
        return NextResponse.json(
            { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to fetch your organization" },
            { status: 500 }
        );
    }
}