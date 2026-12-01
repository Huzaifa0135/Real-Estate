import { describe, it, expect, vi } from "vitest";

// Mock the prisma module before importing the service
vi.mock("@/lib/prisma", () => ({
  prisma: {
    organization: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    verificationDocument: {
      create: vi.fn(),
    },
    organizationMembership: {
      findUnique: vi.fn(),
      count: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}));

// Mock the @prisma/client enum
vi.mock("@prisma/client", () => ({
  VerificationStatus: {
    PENDING: "PENDING",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    EXPIRED: "EXPIRED",
  },
  OrganizationRole: {
    MANAGER: "MANAGER",
    STAFF: "STAFF",
  },
  OrganizationType: {
    SOCIETY: "SOCIETY",
    DEVELOPER: "DEVELOPER",
  },
  PublicationStatus: {
    DRAFT: "DRAFT",
    PUBLISHED: "PUBLISHED",
  },
  ProjectType: {
    RESIDENTIAL: "RESIDENTIAL",
    COMMERCIAL: "COMMERCIAL",
    MIXED: "MIXED",
  },
  PlotStatus: {
    AVAILABLE: "AVAILABLE",
    RESERVED: "RESERVED",
    SOLD: "SOLD",
    HOLD: "HOLD",
  },
  DocumentReviewStatus: {
    SUBMITTED: "SUBMITTED",
    UNDER_REVIEW: "UNDER_REVIEW",
    REVIEWED: "REVIEWED",
    REJECTED: "REJECTED",
  },
  EnquiryStatus: {
    OPEN: "OPEN",
    RESPONDED: "RESPONDED",
    CLOSED: "CLOSED",
  },
}));

import { 
  canTransition, 
  getNextStatus, 
  VALID_TRANSITIONS,
} from "@/lib/services/verification";
import { VerificationStatus } from "@prisma/client";

describe("Verification State Machine", () => {
  describe("VALID_TRANSITIONS", () => {
    it("should define valid transitions for PENDING", () => {
      expect(VALID_TRANSITIONS.PENDING).toContain("APPROVE");
      expect(VALID_TRANSITIONS.PENDING).toContain("REJECT");
      expect(VALID_TRANSITIONS.PENDING).not.toContain("EXPIRE");
      expect(VALID_TRANSITIONS.PENDING).not.toContain("RENEW");
    });
    
    it("should define valid transitions for APPROVED", () => {
      expect(VALID_TRANSITIONS.APPROVED).toContain("EXPIRE");
      expect(VALID_TRANSITIONS.APPROVED).not.toContain("APPROVE");
      expect(VALID_TRANSITIONS.APPROVED).not.toContain("REJECT");
      expect(VALID_TRANSITIONS.APPROVED).not.toContain("RENEW");
    });
    
    it("should define valid transitions for REJECTED", () => {
      expect(VALID_TRANSITIONS.REJECTED).toContain("SUBMIT");
      expect(VALID_TRANSITIONS.REJECTED).not.toContain("APPROVE");
      expect(VALID_TRANSITIONS.REJECTED).not.toContain("REJECT");
      expect(VALID_TRANSITIONS.REJECTED).not.toContain("EXPIRE");
    });
    
    it("should define valid transitions for EXPIRED", () => {
      expect(VALID_TRANSITIONS.EXPIRED).toContain("RENEW");
      expect(VALID_TRANSITIONS.EXPIRED).not.toContain("APPROVE");
      expect(VALID_TRANSITIONS.EXPIRED).not.toContain("REJECT");
      expect(VALID_TRANSITIONS.EXPIRED).not.toContain("EXPIRE");
    });
  });
  
  describe("canTransition", () => {
    it("should allow PENDING -> APPROVE", () => {
      expect(canTransition("PENDING", "APPROVE")).toBe(true);
    });
    
    it("should allow PENDING -> REJECT", () => {
      expect(canTransition("PENDING", "REJECT")).toBe(true);
    });
    
    it("should allow APPROVED -> EXPIRE", () => {
      expect(canTransition("APPROVED", "EXPIRE")).toBe(true);
    });
    
    it("should allow REJECTED -> SUBMIT", () => {
      expect(canTransition("REJECTED", "SUBMIT")).toBe(true);
    });
    
    it("should allow EXPIRED -> RENEW", () => {
      expect(canTransition("EXPIRED", "RENEW")).toBe(true);
    });
    
    it("should reject PENDING -> EXPIRE", () => {
      expect(canTransition("PENDING", "EXPIRE")).toBe(false);
    });
    
    it("should reject APPROVED -> REJECT", () => {
      expect(canTransition("APPROVED", "REJECT")).toBe(false);
    });
    
    it("should reject REJECTED -> EXPIRE", () => {
      expect(canTransition("REJECTED", "EXPIRE")).toBe(false);
    });
    
    it("should reject EXPIRED -> APPROVE", () => {
      expect(canTransition("EXPIRED", "APPROVE")).toBe(false);
    });
  });
  
  describe("getNextStatus", () => {
    it("should return APPROVED for PENDING + APPROVE", () => {
      expect(getNextStatus("PENDING", "APPROVE")).toBe("APPROVED");
    });
    
    it("should return REJECTED for PENDING + REJECT", () => {
      expect(getNextStatus("PENDING", "REJECT")).toBe("REJECTED");
    });
    
    it("should return EXPIRED for APPROVED + EXPIRE", () => {
      expect(getNextStatus("APPROVED", "EXPIRE")).toBe("EXPIRED");
    });
    
    it("should return PENDING for REJECTED + SUBMIT", () => {
      expect(getNextStatus("REJECTED", "SUBMIT")).toBe("PENDING");
    });
    
    it("should return PENDING for EXPIRED + RENEW", () => {
      expect(getNextStatus("EXPIRED", "RENEW")).toBe("PENDING");
    });
    
    it("should return null for invalid transitions", () => {
      expect(getNextStatus("PENDING", "EXPIRE")).toBeNull();
      expect(getNextStatus("APPROVED", "REJECT")).toBeNull();
      expect(getNextStatus("REJECTED", "EXPIRE")).toBeNull();
      expect(getNextStatus("EXPIRED", "APPROVE")).toBeNull();
    });
  });
  
  describe("Complete workflow", () => {
    it("should support full approval workflow: PENDING -> APPROVED -> EXPIRED", () => {
      expect(canTransition("PENDING", "APPROVE")).toBe(true);
      expect(getNextStatus("PENDING", "APPROVE")).toBe("APPROVED");
      
      expect(canTransition("APPROVED", "EXPIRE")).toBe(true);
      expect(getNextStatus("APPROVED", "EXPIRE")).toBe("EXPIRED");
    });
    
    it("should support rejection workflow: PENDING -> REJECTED -> PENDING", () => {
      expect(canTransition("PENDING", "REJECT")).toBe(true);
      expect(getNextStatus("PENDING", "REJECT")).toBe("REJECTED");
      
      expect(canTransition("REJECTED", "SUBMIT")).toBe(true);
      expect(getNextStatus("REJECTED", "SUBMIT")).toBe("PENDING");
    });
    
    it("should support renewal workflow: EXPIRED -> PENDING -> APPROVED", () => {
      expect(canTransition("EXPIRED", "RENEW")).toBe(true);
      expect(getNextStatus("EXPIRED", "RENEW")).toBe("PENDING");
      
      expect(canTransition("PENDING", "APPROVE")).toBe(true);
      expect(getNextStatus("PENDING", "APPROVE")).toBe("APPROVED");
    });
  });
});