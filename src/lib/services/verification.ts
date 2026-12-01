import { prisma } from "@/lib/prisma";
import { VerificationStatus } from "@prisma/client";

/**
 * Verification state machine
 * PENDING -> APPROVED -> EXPIRED
 * PENDING -> REJECTED
 * EXPIRED -> PENDING (on renewal)
 * REJECTED -> PENDING (on resubmission)
 */

export type VerificationAction = "SUBMIT" | "APPROVE" | "REJECT" | "EXPIRE" | "RENEW";

export const VALID_TRANSITIONS: Record<VerificationStatus, VerificationAction[]> = {
  PENDING: ["APPROVE", "REJECT"],
  APPROVED: ["EXPIRE"],
  REJECTED: ["SUBMIT"],
  EXPIRED: ["RENEW"],
};

export function canTransition(from: VerificationStatus, action: VerificationAction): boolean {
  return VALID_TRANSITIONS[from]?.includes(action) ?? false;
}

export function getNextStatus(from: VerificationStatus, action: VerificationAction): VerificationStatus | null {
  const transitions: Record<VerificationStatus, Record<VerificationAction, VerificationStatus | null>> = {
    PENDING: {
      SUBMIT: "PENDING",
      APPROVE: "APPROVED",
      REJECT: "REJECTED",
      EXPIRE: null,
      RENEW: null,
    },
    APPROVED: {
      SUBMIT: null,
      APPROVE: null,
      REJECT: null,
      EXPIRE: "EXPIRED",
      RENEW: null,
    },
    REJECTED: {
      SUBMIT: "PENDING",
      APPROVE: null,
      REJECT: null,
      EXPIRE: null,
      RENEW: null,
    },
    EXPIRED: {
      SUBMIT: null,
      APPROVE: null,
      REJECT: null,
      EXPIRE: null,
      RENEW: "PENDING",
    },
  };
  
  return transitions[from]?.[action] ?? null;
}

/**
 * Submits organization for verification
 */
export async function submitVerification(organizationId: string, userId: string) {
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { verificationStatus: true },
  });
  
  if (!organization) {
    throw new Error("Organization not found");
  }
  
  if (!canTransition(organization.verificationStatus, "SUBMIT")) {
    throw new Error(`Cannot submit for verification from status: ${organization.verificationStatus}`);
  }
  
  await prisma.organization.update({
    where: { id: organizationId },
    data: { verificationStatus: "PENDING" },
  });
  
  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "SUBMIT_VERIFICATION",
      entity: "Organization",
      entityId: organizationId,
      payload: { previousStatus: organization.verificationStatus },
    },
  });
  
  return { success: true };
}

/**
 * Approves organization verification
 */
export async function approveVerification(organizationId: string, userId: string, expiresInDays: number = 365) {
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { verificationStatus: true },
  });
  
  if (!organization) {
    throw new Error("Organization not found");
  }
  
  if (!canTransition(organization.verificationStatus, "APPROVE")) {
    throw new Error(`Cannot approve verification from status: ${organization.verificationStatus}`);
  }
  
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);
  
  await prisma.organization.update({
    where: { id: organizationId },
    data: {
      verificationStatus: "APPROVED",
      verificationExpiresAt: expiresAt,
    },
  });
  
  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "APPROVE_VERIFICATION",
      entity: "Organization",
      entityId: organizationId,
      payload: { previousStatus: organization.verificationStatus, expiresInDays },
    },
  });
  
  return { success: true, expiresAt };
}

/**
 * Rejects organization verification
 */
export async function rejectVerification(organizationId: string, userId: string, reason?: string) {
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { verificationStatus: true },
  });
  
  if (!organization) {
    throw new Error("Organization not found");
  }
  
  if (!canTransition(organization.verificationStatus, "REJECT")) {
    throw new Error(`Cannot reject verification from status: ${organization.verificationStatus}`);
  }
  
  await prisma.organization.update({
    where: { id: organizationId },
    data: { verificationStatus: "REJECTED" },
  });
  
  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "REJECT_VERIFICATION",
      entity: "Organization",
      entityId: organizationId,
      payload: { previousStatus: organization.verificationStatus, reason },
    },
  });
  
  return { success: true };
}

/**
 * Checks and expires verifications that have passed their expiry date
 * This should be run as a cron job daily
 */
export async function checkExpiredVerifications() {
  const now = new Date();
  
  const expiredOrgs = await prisma.organization.findMany({
    where: {
      verificationStatus: "APPROVED",
      verificationExpiresAt: {
        lt: now,
      },
    },
    select: { id: true, name: true, verificationExpiresAt: true },
  });
  
  for (const org of expiredOrgs) {
    await prisma.organization.update({
      where: { id: org.id },
      data: { verificationStatus: "EXPIRED" },
    });
    
    await prisma.auditLog.create({
      data: {
        actorId: "system",
        action: "EXPIRE_VERIFICATION",
        entity: "Organization",
        entityId: org.id,
        payload: { expiredAt: org.verificationExpiresAt },
      },
    });
    
    // TODO: Send notification to organization
    console.log(`Verification expired for organization ${org.name} (${org.id})`);
  }
  
  return { expiredCount: expiredOrgs.length };
}

/**
 * Sends renewal reminders for verifications expiring soon
 * This should be run as a cron job daily
 */
export async function sendRenewalReminders() {
  const now = new Date();
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  
  const expiringOrgs = await prisma.organization.findMany({
    where: {
      verificationStatus: "APPROVED",
      verificationExpiresAt: {
        gte: now,
        lte: thirtyDays,
      },
    },
    select: { id: true, name: true, verificationExpiresAt: true },
  });
  
  for (const org of expiringOrgs) {
    const expiresAt = new Date(org.verificationExpiresAt!);
    const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
    
    // Only send on specific days (30, 7, 1 days before)
    if ([30, 7, 1].includes(daysLeft)) {
      // TODO: Send email notification
      console.log(`Renewal reminder (${daysLeft} days) for organization ${org.name} (${org.id})`);
      
      await prisma.auditLog.create({
        data: {
          actorId: "system",
          action: "RENEWAL_REMINDER",
          entity: "Organization",
          entityId: org.id,
          payload: { daysLeft, expiresAt: org.verificationExpiresAt },
        },
      });
    }
  }
  
  return { remindedCount: expiringOrgs.length };
}

/**
 * Runs all verification maintenance tasks
 * This is the main cron job function
 */
export async function runVerificationCron() {
  const [expired, reminded] = await Promise.all([
    checkExpiredVerifications(),
    sendRenewalReminders(),
  ]);
  
  console.log(`Verification cron completed: ${expired.expiredCount} expired, ${reminded.remindedCount} reminded`);
  
  return { expired, reminded };
}