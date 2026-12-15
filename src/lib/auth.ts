import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { prisma } from "./prisma";
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "INVESTOR", // <-- Default Buyer
        input: false,              // <-- User khud change nahi kar sakta
      },
    },
  },
  trustedOrigins: ["http://localhost:3000"],
  plugins: [nextCookies()],
});