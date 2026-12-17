"use client";

import { useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const configured = isSupabaseConfigured();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!configured) {
      setError("Supabase is not configured.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/admin/auth/callback?next=/admin/reset-password`,
        },
      );

      if (resetError) {
        const code = (resetError as { code?: string; status?: number }).code;
        const status = (resetError as { status?: number }).status;
        if (code === "over_email_send_rate_limit" || status === 429) {
          setError(
            "Email rate limit reached (Supabase default SMTP allows 2 emails per hour). Wait before requesting another email, or check your inbox/spam for the earlier link.",
          );
          return;
        }
        setError("Unable to dispatch password reset email right now. Please try again shortly.");
        return;
      }
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-xl border border-stone-200 bg-white p-8 shadow-xs">
        <h1 className="text-xl font-semibold text-stone-900">Owner Password Recovery</h1>
        <p className="mt-1 text-xs text-stone-600">
          Resetting your password still requires TOTP MFA verification before accessing Admin.
        </p>

        {sent ? (
          <p className="mt-6 rounded-md bg-emerald-50 p-3 text-xs text-emerald-800">
            If that owner email is registered, a recovery link has been sent. Open the link in this
            browser to continue.
          </p>
        ) : (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            {error && (
              <p role="alert" className="rounded-md bg-red-50 p-3 text-xs text-red-700">
                {error}
              </p>
            )}
            <div>
              <label htmlFor="reset-email" className="block text-xs font-medium text-stone-700">
                Owner Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm"
              />
            </div>
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Sending..." : "Send Recovery Email"}
            </Button>
          </form>
        )}

        <div className="mt-4 text-center">
          <Link href="/admin/login" className="text-xs text-stone-600 underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
