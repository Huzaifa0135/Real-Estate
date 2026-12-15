import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Releases reservations that have been RESERVED for more than 48 hours.
// NOTE: This internal cron endpoint has no authentication by design for local
// development. In production it MUST be secured (e.g. CRON_SECRET bearer
// token like /api/cron/verify-expiry, or a platform cron auth header).
export async function GET() {
  try {
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);

    const result = await prisma.plot.updateMany({
      where: {
        status: "RESERVED",
        updatedAt: { lt: cutoff },
      },
      data: { status: "AVAILABLE" },
    });

    return NextResponse.json({ success: true, releasedCount: result.count });
  } catch (error) {
    console.error("Reservation expiry cron failed:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to release expired reservations" },
      { status: 500 }
    );
  }
}
