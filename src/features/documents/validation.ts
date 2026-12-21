import { z } from "zod";

export const createDocumentSchema = z.object({
  projectId: z.string().min(1),
  plotId: z.string().optional(),
  type: z.enum(["NOC", "LAYOUT_PLAN", "APPROVAL_LETTER", "COMPLETION_CERT", "OTHER"]),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
});

export const reviewDocumentSchema = z.object({
  decision: z.enum(["APPROVE", "REJECT"]),
  notes: z.string().optional(),
}).refine((data) => data.decision !== "REJECT" || (data.notes && data.notes.length > 0), {
  message: "Rejection reason is required",
  path: ["notes"],
});