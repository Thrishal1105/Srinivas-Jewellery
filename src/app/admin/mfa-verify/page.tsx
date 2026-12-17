"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { Button } from "@/components/ui/button";

export default function AdminMfaVerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enrollQr, setEnrollQr] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!configured) {
      return;
    }

    const loadFactors = async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error: listErr } = await supabase.auth.mfa.listFactors();
        if (listErr) {
          setError("Unable to load authenticator factors.");
          return;
        }
        const verifiedTotp = data.totp.find((f: { status: string }) => f.status === "verified");
        if (verifiedTotp) {
          setFactorId(verifiedTotp.id);
        } else {
          const { data: enrolled, error: enrollErr } = await supabase.auth.mfa.enroll({
            factorType: "totp",
            friendlyName: "Srinivas Owner Authenticator",
          });
          if (enrollErr || !enrolled) {
            setError("Sign in as owner first before enrolling TOTP MFA.");
          } else {
            setFactorId(enrolled.id);
            setEnrollQr(enrolled.totp.qr_code);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    void loadFactors();
  }, [configured]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId || !configured) return;
    setError(null);
    setSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: verifyErr } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: code.trim(),
      });
      if (verifyErr) {
        setError("Invalid authenticator code. Please try again.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Verification failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-xl border border-stone-200 bg-white p-8 shadow-xs">
        <h1 className="text-xl font-semibold text-stone-900">TOTP MFA Verification</h1>
        <p className="mt-1 text-xs text-stone-600">
          Enter the 6-digit code from your authenticator app to unlock owner privileges (AAL2).
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="mt-6 text-xs text-stone-500">Checking MFA status...</p>
        ) : (
          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            {enrollQr && (
              <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-center">
                <p className="mb-2 text-xs font-medium text-stone-700">
                  First-time setup: scan this QR code in Google Authenticator / Authy
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={enrollQr} alt="TOTP MFA QR Code" className="mx-auto h-40 w-40" />
              </div>
            )}
            <div>
              <label htmlFor="mfa-code" className="block text-xs font-medium text-stone-700">
                6-Digit Authenticator Code
              </label>
              <input
                id="mfa-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-center font-mono text-base tracking-widest"
              />
            </div>
            <Button type="submit" disabled={submitting || !factorId} className="w-full">
              {submitting ? "Verifying..." : "Verify & Enter Admin"}
            </Button>
          </form>
        )}
        <div className="mt-4 flex justify-center">
          <AdminSignOutButton />
        </div>
      </div>
    </main>
  );
}
