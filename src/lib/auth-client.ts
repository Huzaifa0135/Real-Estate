import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth"; // Type import (server bundle client mein nahi jayega)

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()], // <-- Yeh add karein
});

export const { signIn, signUp, signOut, useSession } = authClient;