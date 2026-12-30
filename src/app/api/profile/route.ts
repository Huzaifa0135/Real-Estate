import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  image: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => value === "" || /^https?:\/\//.test(value), "Photo must be a valid http(s) URL")
    .optional(),
});

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: parsed.error.issues[0]?.message || "Invalid profile data" },
      { status: 422 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      image: parsed.data.image ? parsed.data.image : null,
    },
    select: { id: true, name: true, email: true, image: true, role: true },
  });

  return NextResponse.json({ user: updated });
}
