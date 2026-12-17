"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

export function AdminLoginForm({ initialError }: { initialError?: string | null }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [submitting, setSubmitting] = useState(false);

  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!configured) {
      setError("Supabase credentials are not configured in environment variables.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("Invalid owner credentials.");
        return;
      }

      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData?.currentLevel === "aal2") {
        router.push("/admin");
      } else {
        router.push("/admin/mfa-verify");
      }
      router.refresh();
    } catch {
      setError("Unable to authenticate right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-xl border border-stone-200 bg-white p-8 shadow-xs">
        <h1 className="text-xl font-semibold text-stone-900">Owner Sign In</h1>
        <p className="mt-1 text-xs text-stone-600">
          Single-owner portal. TOTP MFA verification is required after sign-in.
        </p>

        {!configured && (
          <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Supabase environment variables are pending configuration. Set{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to sign in.
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-stone-700">
              Owner Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-stone-700">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm"
            />
          </div>
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Signing in..." : "Continue to MFA"}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <Link href="/admin/forgot-password" className="text-xs text-stone-600 underline">
            Forgot password?
          </Link>
        </div>
      </div>
    </main>
  );
}
