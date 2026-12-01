import { z } from "zod";

export const createOrganizationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  type: z.enum(["SOCIETY", "DEVELOPER"]),
  description: z.string().max(2000).optional(),
  city: z.string().min(2).max(100),
  address: z.string().max(500).optional(),
  contactEmail: z.string().email("Invalid email address"),
  contactPhone: z.string().max(20).optional(),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
});

export const updateOrganizationSchema = createOrganizationSchema.partial().extend({
  logoUrl: z.string().url().optional().or(z.literal("")),
});

export const organizationQuerySchema = z.object({
  page: z.coerce.number().positive().default(1),
  limit: z.coerce.number().positive().max(50).default(10),
  type: z.enum(["SOCIETY", "DEVELOPER"]).optional(),
  verified: z.coerce.boolean().optional(),
  city: z.string().optional(),
  search: z.string().optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.enum(["MANAGER", "STAFF"]),
});

export const updateMemberRoleSchema = z.object({
  role: z.enum(["MANAGER", "STAFF"]),
});

export const submitVerificationSchema = z.object({
  documents: z.array(z.object({
    name: z.string().min(1),
    fileUrl: z.string().url(),
    fileType: z.string(),
    fileSize: z.number().positive(),
  })).min(1, "At least one document is required"),
});

export const reviewVerificationSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  notes: z.string().optional(),
  expiresInDays: z.number().positive().optional(),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type OrganizationQueryInput = z.infer<typeof organizationQuerySchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;
export type SubmitVerificationInput = z.infer<typeof submitVerificationSchema>;
export type ReviewVerificationInput = z.infer<typeof reviewVerificationSchema>;