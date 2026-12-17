"use client";

import React, { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";

interface TotpFactorSummary {
  id: string;
  friendlyName: string;
  status: string;
  createdAt: string;
}

export function AdminSecurityManager({
  ownerEmail,
  ownerId,
}: {
  ownerEmail: string;
  ownerId: string;
}) {
  const configured = isSupabaseConfigured();
  const [factors, setFactors] = useState<TotpFactorSummary[]>([]);
  const [aal, setAal] = useState<string>("aal2");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  useEffect(() => {
    if (!configured) return;
    const loadSecurity = async () => {
      const supabase = createSupabaseBrowserClient();
      const [{ data: factorData }, { data: aalData }] = await Promise.all([
        supabase.auth.mfa.listFactors(),
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      ]);
      setFactors(
        (
          (factorData?.totp ?? []) as Array<{
            id: string;
            friendly_name?: string;
            status: string;
            created_at: string;
          }>
        ).map((f) => ({
          id: f.id,
          friendlyName: f.friendly_name ?? "Owner Authenticator",
          status: f.status,
          createdAt: f.created_at,
        })),
      );
      if (aalData?.currentLevel) setAal(aalData.currentLevel);
    };
    void loadSecurity();
  }, [configured]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!configured) return;
    if (password.length < 12) {
      setFeedback({ type: "error", message: "Use at least 12 characters for your owner password." });
      return;
    }
    if (password !== confirmPassword) {
      setFeedback({ type: "error", message: "Password confirmation does not match." });
      return;
    }

    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setFeedback({ type: "error", message: error.message });
        return;
      }
      setPassword("");
      setConfirmPassword("");
      setFeedback({
        type: "success",
        message: "Owner password updated securely under AAL2 session.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900">Single-Owner Session Status</h2>
            <AdminStatusBadge tone="verified">AAL2 Enforced ({aal.toUpperCase()})</AdminStatusBadge>
          </div>
          <div className="space-y-1.5 text-xs text-stone-700">
            <p>
              <strong>Authorized Email:</strong> {ownerEmail}
            </p>
            <p>
              <strong>Profile UID:</strong> <code>{ownerId}</code>
            </p>
            <p>
              <strong>Public Signups:</strong> Disabled at Auth & PostgreSQL (`idx_profiles_single_owner`)
            </p>
          </div>
          <div className="pt-2">
            <AdminSignOutButton />
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-stone-900">Enrolled TOTP Authenticators</h2>
          {factors.length === 0 ? (
            <p className="text-xs text-stone-500">Checking enrolled TOTP factors...</p>
          ) : (
            <div className="space-y-2">
              {factors.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-stone-900">{f.friendlyName}</p>
                    <p className="text-[11px] text-stone-500">
                      Added {new Date(f.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <AdminStatusBadge tone={f.status === "verified" ? "verified" : "pending"}>
                    {f.status}
                  </AdminStatusBadge>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <form
        onSubmit={handlePasswordChange}
        className="max-w-lg space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
      >
        <h2 className="text-sm font-semibold text-stone-900">Update Owner Password</h2>
        <div>
          <label className="block text-xs font-medium text-stone-700">New Password *</label>
          <input
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-700">Confirm Password *</label>
          <input
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
          />
        </div>
        <Button
          type="submit"
          size="sm"
          disabled={saving}
          className="bg-stone-900 text-white hover:bg-stone-800"
        >
          {saving ? "Updating Password..." : "Update Password"}
        </Button>
      </form>
    </div>
  );
}
