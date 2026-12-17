"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const configured = isSupabaseConfigured();

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!configured) {
      setError("Supabase is not configured.");
      return;
    }
    if (password.length < 12) {
      setError("Use at least 12 characters for your owner password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        setError("Unable to update password. Request a fresh recovery email.");
        return;
      }

      // Enforce AAL2 MFA check after password reset before entering Admin
      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      router.push(aalData?.currentLevel === "aal2" ? "/admin" : "/admin/mfa-verify");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-xl border border-stone-200 bg-white p-8 shadow-xs">
        <h1 className="text-xl font-semibold text-stone-900">Set New Owner Password</h1>
        <p className="mt-1 text-xs text-stone-600">
          TOTP MFA verification remains mandatory before accessing the owner panel.
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleUpdate} className="mt-6 space-y-4">
          <div>
            <label htmlFor="new-password" className="block text-xs font-medium text-stone-700">
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="block text-xs font-medium text-stone-700">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm"
            />
          </div>
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Updating..." : "Update Password & Continue"}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <Link href="/admin/login" className="text-xs text-stone-600 underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
