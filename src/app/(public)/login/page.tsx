"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const res = await signIn.email({ email, password });

    if (res.error) {
      setError(res.error.message || "Invalid email or password.");
      setLoading(false);
      return;
    }

    try {
      const sessionRes = await authClient.getSession();
      const user = sessionRes.data?.user as { role?: string } | undefined;
      const role = user?.role;

      // If middleware sent the user here from a protected page, go back there.
      const next = new URLSearchParams(window.location.search).get("next");
      if (next && next.startsWith("/") && !next.startsWith("//")) {
        router.push(next);
        return;
      }

      // Role values must match the UserRole enum in prisma/schema.prisma
      if (role === "PLATFORM_ADMIN") {
        router.push("/admin");
      } else if (role === "MANAGER" || role === "ORG_STAFF") {
        router.push("/organizations/projects");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      console.error("Session fetch error:", err);
      setError("Login successful, but failed to redirect. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="max-w-md w-full bg-card p-8 rounded-xl shadow-lg border border-border">
        <h1 className="text-3xl font-bold mb-2 text-center text-foreground">Sign In</h1>
        <p className="text-muted-foreground text-center mb-8">Welcome back to EasyProperty</p>

        {error && (
          <div className="bg-destructive/10 text-destructive p-3 rounded mb-4 text-sm border border-destructive/20">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Email</label>
            <input
              name="email"
              type="email"
              required
              className="w-full border border-input rounded-lg px-4 py-3 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Password</label>
            <input
              name="password"
              type="password"
              required
              className="w-full border border-input rounded-lg px-4 py-3 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg font-bold text-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50 mt-4 cursor-pointer"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-8">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-primary font-semibold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}