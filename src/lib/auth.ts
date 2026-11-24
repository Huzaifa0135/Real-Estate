import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma"; // Aapka Prisma client

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  // Trusted origins (agar aap localhost ke ilawa kisi aur URL se access karte hain)
  trustedOrigins: ["http://localhost:3000"],
});