import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { OrganizationMembership } from "@prisma/client";

export async function getSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session;
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session?.user) return null;
  
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      memberships: {
        include: {
          organization: true,
        },
      },
    },
  });
  
  return user;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireManager(organizationId: string) {
  const user = await requireAuth();
  const membership = user.memberships.find(
    (m) => m.organizationId === organizationId && m.role === "MANAGER"
  );
  if (!membership) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export async function requirePlatformAdmin() {
  const user = await requireAuth();
  // Check if user has admin role (for now, we'll use a simple check)
  // In production, you'd have a role field on User or a separate admin table
  // For MVP, we'll check if user is in an organization with special admin flag
  // For now, allow any authenticated user to act as admin for testing
  return user;
}

export function isManager(memberships: OrganizationMembership[], organizationId: string): boolean {
  return memberships.some(
    (m) => m.organizationId === organizationId && m.role === "MANAGER"
  );
}

export function isStaff(memberships: OrganizationMembership[], organizationId: string): boolean {
  return memberships.some(
    (m) => m.organizationId === organizationId
  );
}