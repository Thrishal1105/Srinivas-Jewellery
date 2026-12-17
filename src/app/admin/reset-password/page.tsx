"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

function mapPasswordUpdateError(err: { code?: string; status?: number; message?: string }): string {
  const code = err.code ?? "";
  const msg = (err.message ?? "").toLowerCase();

  if (code === "insufficient_aal" || msg.includes("aal2")) {
    return "Enter your 6-digit authenticator code (TOTP MFA) to authorize updating your password.";
  }
  if (code === "same_password" || msg.includes("different from the old password")) {
    return "New password must be different from your current password.";
  }
  if (code === "weak_password" || msg.includes("password should")) {
    return "Choose a stronger password (at least 12 characters with letters, numbers, and symbols).";
  }
  if (code === "reauthentication_needed" || msg.includes("reauthentication")) {
    return "Your recovery session requires fresh verification. Request a new recovery email.";
  }
  if (code === "over_request_rate_limit" || err.status === 429) {
    return "Too many password update attempts. Please wait a moment and try again.";
  }
  if (
    err.status === 401 ||
    err.status === 403 ||
    msg.includes("session") ||
    msg.includes("expired") ||
    msg.includes("jwt")
  ) {
    return "Your recovery session has expired or is invalid. Request a fresh recovery email.";
  }
  return "Unable to update password right now. Please request a fresh recovery email.";
}

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [mfaCode, setMfaCode] = useState("");
  const [verifiedFactorId, setVerifiedFactorId] = useState<string | null>(null);
  const [needsMfa, setNeedsMfa] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) {
      return;
    }

    const verifyRecoverySession = async () => {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();
      if (userErr || !user) {
        setSessionReady(false);
        setError("Your recovery session has expired or is invalid. Request a fresh recovery email.");
        return;
      }

      const [{ data: aalData }, { data: factorsData }] = await Promise.all([
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
        supabase.auth.mfa.listFactors(),
      ]);

      const verifiedTotp = factorsData?.totp?.find(
        (f: { id: string; status: string }) => f.status === "verified",
      );
      if (verifiedTotp && aalData?.currentLevel !== "aal2") {
        setVerifiedFactorId(verifiedTotp.id);
        setNeedsMfa(true);
      } else {
        setNeedsMfa(false);
      }
      setSessionReady(true);
    };

    void verifyRecoverySession();
  }, [configured]);

  const effectiveSessionReady = configured ? sessionReady : false;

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

      // When MFA is already enrolled on the owner account, Supabase requires AAL2 before updating password
      if (needsMfa && verifiedFactorId) {
        const cleanCode = mfaCode.trim();
        if (!/^[0-9]{6}$/.test(cleanCode)) {
          setError("Enter the 6-digit authenticator code from your TOTP app.");
          return;
        }
        const { error: mfaErr } = await supabase.auth.mfa.challengeAndVerify({
          factorId: verifiedFactorId,
          code: cleanCode,
        });
        if (mfaErr) {
          setError("Invalid authenticator code. Check your TOTP app and try again.");
          return;
        }
        setNeedsMfa(false);
      }

      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        const errCode = (updateErr as { code?: string }).code;
        if (errCode === "insufficient_aal") {
          const { data: factorsData } = await supabase.auth.mfa.listFactors();
          const verifiedTotp = factorsData?.totp?.find(
            (f: { id: string; status: string }) => f.status === "verified",
          );
          if (verifiedTotp) {
            setVerifiedFactorId(verifiedTotp.id);
            setNeedsMfa(true);
          }
        }
        setError(
          mapPasswordUpdateError(
            updateErr as { code?: string; status?: number; message?: string },
          ),
        );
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
          {needsMfa
            ? "Your account has TOTP MFA active. Verify your 6-digit authenticator code to authorize resetting your password."
            : "TOTP MFA verification remains mandatory before accessing the owner panel."}
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleUpdate} className="mt-6 space-y-4">
          {needsMfa && (
            <div>
              <label htmlFor="reset-mfa-code" className="block text-xs font-medium text-stone-700">
                6-Digit Authenticator Code (Required for AAL2)
              </label>
              <input
                id="reset-mfa-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-center font-mono text-base tracking-widest"
              />
            </div>
          )}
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
              disabled={effectiveSessionReady === false}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm disabled:bg-stone-100"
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
              disabled={effectiveSessionReady === false}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm disabled:bg-stone-100"
            />
          </div>
          <Button
            type="submit"
            disabled={submitting || effectiveSessionReady === false}
            className="w-full"
          >
            {submitting
              ? "Updating..."
              : needsMfa
                ? "Verify MFA & Update Password"
                : "Update Password & Continue"}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs text-stone-600">
          <Link href="/admin/forgot-password" className="underline">
            Request Fresh Recovery Email
          </Link>
          <Link href="/admin/login" className="underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
