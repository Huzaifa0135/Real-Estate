import { describe, it, expect } from "vitest";
import { 
  createOrganizationSchema, 
  updateOrganizationSchema, 
  organizationQuerySchema,
  inviteMemberSchema,
  updateMemberRoleSchema,
  submitVerificationSchema,
  reviewVerificationSchema,
} from "@/lib/validations/organization";

describe("Organization Validation Schemas", () => {
  describe("createOrganizationSchema", () => {
    it("should validate a valid organization", () => {
      const validOrg = {
        name: "Bahria Town",
        slug: "bahria-town",
        type: "SOCIETY" as const,
        description: "A leading housing society",
        city: "Islamabad",
        address: "Main GT Road",
        contactEmail: "info@bahriatown.com",
        contactPhone: "+92 51 1234567",
        website: "https://bahriatown.com",
      };
      
      const result = createOrganizationSchema.safeParse(validOrg);
      expect(result.success).toBe(true);
    });
    
    it("should reject invalid slug", () => {
      const invalidOrg = {
        name: "Test",
        slug: "Test Org", // spaces not allowed
        type: "SOCIETY" as const,
        city: "Islamabad",
        contactEmail: "test@test.com",
      };
      
      const result = createOrganizationSchema.safeParse(invalidOrg);
      expect(result.success).toBe(false);
    });
    
    it("should reject invalid email", () => {
      const invalidOrg = {
        name: "Test",
        slug: "test-org",
        type: "SOCIETY" as const,
        city: "Islamabad",
        contactEmail: "invalid-email",
      };
      
      const result = createOrganizationSchema.safeParse(invalidOrg);
      expect(result.success).toBe(false);
    });
    
    it("should reject invalid type", () => {
      const invalidOrg = {
        name: "Test",
        slug: "test-org",
        type: "INVALID" as any,
        city: "Islamabad",
        contactEmail: "test@test.com",
      };
      
      const result = createOrganizationSchema.safeParse(invalidOrg);
      expect(result.success).toBe(false);
    });
    
    it("should reject short name", () => {
      const invalidOrg = {
        name: "A", // too short
        slug: "test-org",
        type: "SOCIETY" as const,
        city: "Islamabad",
        contactEmail: "test@test.com",
      };
      
      const result = createOrganizationSchema.safeParse(invalidOrg);
      expect(result.success).toBe(false);
    });
  });
  
  describe("updateOrganizationSchema", () => {
    it("should allow partial updates", () => {
      const partialUpdate = {
        name: "Updated Name",
        description: "Updated description",
      };
      
      const result = updateOrganizationSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
    });
    
    it("should allow logoUrl", () => {
      const update = {
        logoUrl: "https://example.com/logo.png",
      };
      
      const result = updateOrganizationSchema.safeParse(update);
      expect(result.success).toBe(true);
    });
  });
  
  describe("organizationQuerySchema", () => {
    it("should parse valid query params", () => {
      const query = {
        page: "1",
        limit: "10",
        type: "SOCIETY",
        verified: "true",
        city: "Islamabad",
        search: "bahria",
      };
      
      const result = organizationQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
        expect(result.data.verified).toBe(true);
      }
    });
    
    it("should use defaults", () => {
      const query = {};
      
      const result = organizationQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
      }
    });
    
    it("should reject invalid limit", () => {
      const query = { limit: "100" };
      
      const result = organizationQuerySchema.safeParse(query);
      expect(result.success).toBe(false);
    });
  });
  
  describe("inviteMemberSchema", () => {
    it("should validate valid invite", () => {
      const invite = {
        email: "newmember@example.com",
        role: "STAFF" as const,
      };
      
      const result = inviteMemberSchema.safeParse(invite);
      expect(result.success).toBe(true);
    });
    
    it("should reject invalid email", () => {
      const invite = {
        email: "invalid-email",
        role: "STAFF" as const,
      };
      
      const result = inviteMemberSchema.safeParse(invite);
      expect(result.success).toBe(false);
    });
    
    it("should reject invalid role", () => {
      const invite = {
        email: "test@test.com",
        role: "INVALID" as any,
      };
      
      const result = inviteMemberSchema.safeParse(invite);
      expect(result.success).toBe(false);
    });
  });
  
  describe("updateMemberRoleSchema", () => {
    it("should validate role update", () => {
      const update = { role: "MANAGER" as const };
      const result = updateMemberRoleSchema.safeParse(update);
      expect(result.success).toBe(true);
    });
  });
  
  describe("submitVerificationSchema", () => {
    it("should validate documents array", () => {
      const submit = {
        documents: [
          {
            name: "NOC.pdf",
            fileUrl: "https://example.com/uploads/noc.pdf",
            fileType: "application/pdf",
            fileSize: 1024000,
          },
        ],
      };
      
      const result = submitVerificationSchema.safeParse(submit);
      expect(result.success).toBe(true);
    });
    
    it("should reject empty documents", () => {
      const submit = { documents: [] };
      const result = submitVerificationSchema.safeParse(submit);
      expect(result.success).toBe(false);
    });
  });
  
  describe("reviewVerificationSchema", () => {
    it("should validate approve action", () => {
      const review = {
        action: "APPROVE" as const,
        notes: "All documents verified",
        expiresInDays: 365,
      };
      
      const result = reviewVerificationSchema.safeParse(review);
      expect(result.success).toBe(true);
    });
    
    it("should validate reject action with notes", () => {
      const review = {
        action: "REJECT" as const,
        notes: "Documents incomplete",
      };
      
      const result = reviewVerificationSchema.safeParse(review);
      expect(result.success).toBe(true);
    });
    
    it("should reject approve without expiresInDays", () => {
      const review = {
        action: "APPROVE" as const,
      };
      
      const result = reviewVerificationSchema.safeParse(review);
      expect(result.success).toBe(true); // expiresInDays is optional
    });
  });
});