"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AdminAuthHashCompletePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const completeHashRecovery = async () => {
      if (!isSupabaseConfigured()) {
        router.replace("/admin/login");
        return;
      }

      const rawHash = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.hash;
      const params = new URLSearchParams(rawHash);
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      const type = params.get("type");
      const hashError = params.get("error_code") ?? params.get("error");

      // Scrub sensitive fragment parameters from the URL bar immediately
      if (rawHash) {
        window.history.replaceState(null, "", window.location.pathname);
      }

      if (hashError) {
        const code = hashError.includes("expired")
          ? "recovery_expired"
          : "recovery_invalid";
        router.replace(`/admin/login?error=${code}`);
        return;
      }

      if (!accessToken || !refreshToken || type !== "recovery") {
        router.replace("/admin/login?error=recovery_invalid");
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { error: sessionErr } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (sessionErr) {
        setError("This recovery link is invalid or expired. Please request a fresh one.");
        return;
      }

      router.replace("/admin/reset-password");
      router.refresh();
    };

    void completeHashRecovery();
  }, [router]);

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-xl border border-stone-200 bg-white p-8 text-center shadow-xs">
        <h1 className="text-lg font-semibold text-stone-900">
          {error ? "Recovery Link Invalid" : "Verifying Recovery Link"}
        </h1>
        {error ? (
          <>
            <p role="alert" className="mt-3 text-xs text-red-700">
              {error}
            </p>
            <Link
              href="/admin/forgot-password"
              className="mt-4 inline-block text-xs font-medium text-stone-800 underline"
            >
              Request a fresh recovery email
            </Link>
          </>
        ) : (
          <p className="mt-2 text-xs text-stone-600">
            Establishing secure recovery session...
          </p>
        )}
      </div>
    </main>
  );
}
