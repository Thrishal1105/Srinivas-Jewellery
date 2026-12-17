import Link from "next/link";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { getAdminSessionContext } from "@/lib/auth/guard";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const configured = isSupabaseConfigured();
  const session = await getAdminSessionContext();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-semibold text-stone-900">
          Srinivas Jewellery & Works — Owner Admin Shell
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Strictly English-only protected area (<code>noindex, nofollow</code>, excluded from{" "}
          <code>next-intl</code> locale rewriting). Full 20-module CMS & catalogue UI arrives in
          Phase 4.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
            <p className="font-semibold text-stone-900">Supabase Auth & Database</p>
            <p className="mt-1">
              Status:{" "}
              <span className="font-medium">
                {configured ? "Configured" : "Pending .env keys (dev fixture mode)"}
              </span>
            </p>
          </div>
          <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
            <p className="font-semibold text-stone-900">Owner Session (TOTP AAL2)</p>
            <p className="mt-1">
              {session?.isOwner && session.aal === "aal2"
                ? `Verified owner (${session.email})`
                : "Not authenticated with AAL2 MFA"}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/admin/login"
            className="inline-flex items-center rounded-md bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
          >
            Owner Sign In
          </Link>
          <Link
            href="/admin/mfa-verify"
            className="inline-flex items-center rounded-md border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
          >
            Verify TOTP MFA
          </Link>
          {session && <AdminSignOutButton />}
        </div>
      </div>
    </main>
  );
}
