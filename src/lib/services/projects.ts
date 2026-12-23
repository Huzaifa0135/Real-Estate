import { PublicationStatus } from "@prisma/client";
import { z } from "zod";

export { PublicationStatus } from "@prisma/client";

export const createProjectSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(200),
  description: z.string().max(5000).optional(),
  city: z.string().min(2, "City is required").max(100),
  area: z.string().max(100).optional(),
  address: z.string().max(500).optional(),
  projectType: z.enum(["RESIDENTIAL", "COMMERCIAL", "MIXED"]),
  priceFrom: z.number().positive("Price must be positive").optional(),
  priceTo: z.number().positive("Price must be positive").optional(),
  informationSource: z.string().min(2, "Information source is required").max(500),
  launchDate: z.union([z.iso.date(), z.iso.datetime()]).optional(),
  completionDate: z.union([z.iso.date(), z.iso.datetime()]).optional(),
  installmentAvailable: z.boolean().default(false),
}).refine((data) => {
  if (data.priceFrom && data.priceTo) {
    return data.priceFrom <= data.priceTo;
  }
  return true;
}, {
  message: "Price from must be less than or equal to price to",
  path: ["priceTo"],
});

export const updateProjectSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(200).optional(),
  description: z.string().max(5000).optional(),
  city: z.string().min(2, "City is required").max(100).optional(),
  area: z.string().max(100).optional(),
  address: z.string().max(500).optional(),
  projectType: z.enum(["RESIDENTIAL", "COMMERCIAL", "MIXED"]).optional(),
  priceFrom: z.number().positive("Price must be positive").optional(),
  priceTo: z.number().positive("Price must be positive").optional(),
  informationSource: z.string().min(2, "Information source is required").max(500).optional(),
  launchDate: z.union([z.iso.date(), z.iso.datetime()]).optional(),
  completionDate: z.union([z.iso.date(), z.iso.datetime()]).optional(),
  installmentAvailable: z.boolean().optional(),
}).refine((data) => {
  if (data.priceFrom && data.priceTo) {
    return data.priceFrom <= data.priceTo;
  }
  return true;
}, {
  message: "Price from must be less than or equal to price to",
  path: ["priceTo"],
});

export const projectQuerySchema = z.object({
  page: z.coerce.number().positive().default(1),
  limit: z.coerce.number().positive().max(100).default(10),
  status: z.nativeEnum(PublicationStatus).optional(),
  city: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(["title", "city", "createdAt", "updatedAt", "expiresAt", "priceFrom"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ProjectQueryInput = z.infer<typeof projectQuerySchema>;

const STATUS_TRANSITIONS: Record<PublicationStatus, PublicationStatus[]> = {
  DRAFT: ["PENDING_REVIEW"],
  PENDING_REVIEW: ["PUBLISHED", "REJECTED", "DRAFT"],
  PUBLISHED: ["EXPIRED", "SOLD"],
  REJECTED: ["DRAFT"],
  EXPIRED: ["DRAFT"],
  SOLD: [],
};

export function generateSlug(name: string, existingSlugs: string[]): string {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .substring(0, 80);

  let slug = baseSlug;
  let counter = 1;

  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

export function validateTransition(
  current: PublicationStatus,
  next: PublicationStatus
): { valid: boolean; allowed: PublicationStatus[] } {
  const allowed = STATUS_TRANSITIONS[current] || [];
  return {
    valid: allowed.includes(next),
    allowed,
  };
}

export function validatePriceRange(
  min: number | null | undefined,
  max: number | null | undefined
): boolean {
  if (min === undefined || max === undefined || min === null || max === null) return true;
  if (min <= 0 || max <= 0) return false;
  return min <= max;
}

export function validateCoordinates(
  lat: number,
  lng: number
): boolean {
  const pakistanBounds = {
    lat: { min: 23.7, max: 37.1 },
    lng: { min: 60.9, max: 77.8 },
  };

  return (
    lat >= pakistanBounds.lat.min &&
    lat <= pakistanBounds.lat.max &&
    lng >= pakistanBounds.lng.min &&
    lng <= pakistanBounds.lng.max
  );
}

export function calculateExpiryDate(): Date {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 20);
  return expiry;
}