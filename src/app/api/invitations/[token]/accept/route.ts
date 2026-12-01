import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    
    // For MVP, we'll use a simple token verification
    // In production, you'd store the token in the database with expiry
    // For now, we'll just redirect to the register/login page with the token
    
    const session = await auth.api.getSession({ headers: await headers() });
    
    if (session?.user) {
      // User is already logged in, check if they have a pending invitation
      // For now, just return success
      return NextResponse.json({ success: true, message: "Invitation accepted" });
    }
    
    // Redirect to register page with token
    const registerUrl = new URL("/register", request.url);
    registerUrl.searchParams.set("invitation", token);
    
    return NextResponse.redirect(registerUrl);
  } catch (error) {
    console.error("POST /api/invitations/[token]/accept error:", error);
    return NextResponse.json(
      { type: "about:blank", title: "Internal server error", status: 500, code: "INTERNAL_ERROR", detail: "Failed to accept invitation" },
      { status: 500 }
    );
  }
}