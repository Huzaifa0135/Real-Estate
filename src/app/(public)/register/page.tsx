"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // By default, koi role nahi bhej rahe, backend khud INVESTOR set karega
    const res = await signUp.email({
      name,
      email,
      password,
    });

    if (res.error) {
      setError(res.error.message || "Something went wrong");
      setLoading(false);
    } else {
      // Buyer (Investor) ka dashboard
      router.push("/dashboard");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="max-w-md w-full bg-card p-8 rounded-xl shadow-lg border border-border">
        <h1 className="text-3xl font-bold mb-2 text-center text-foreground">Create Account</h1>
        <p className="text-muted-foreground text-center mb-8">Join EasyProperty as a Buyer</p>

        {error && (
          <div className="bg-destructive/10 text-destructive p-3 rounded mb-4 text-sm border border-destructive/20">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Full Name</label>
            <input
              name="name"
              required
              className="w-full border border-input rounded-lg px-4 py-3 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Muhammad Huzaifa"
            />
          </div>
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
              minLength={8}
              className="w-full border border-input rounded-lg px-4 py-3 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Minimum 8 characters"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg font-bold text-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50 mt-4 cursor-pointer"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-8">
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}