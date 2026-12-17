import {
  AdminAlertBanner,
  AdminPageHeader,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { getAdminBackupsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminBackupsPage() {
  const data = await getAdminBackupsPageData();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Backup & Recovery"
        description="Operational backup targets, verified restoration drill record, and step-by-step owner recovery documentation."
      />

      <AdminAlertBanner
        type="info"
        title="Automated Encrypted Off-Platform Backups (Phase 5 & Phase 7)"
        message="Scheduled backup scripts and off-platform storage automation complete in Phase 5 / Phase 7. Manual logical pg_dump/pg_restore restoration has been verified against an isolated disposable database."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-stone-600">Recovery Point Objective (RPO)</p>
          <p className="mt-1.5 text-xl font-semibold text-stone-900">&lt;= 24 Hours</p>
          <p className="mt-1 text-[11px] text-stone-500">Daily automated logical + WAL target</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-stone-600">Recovery Time Objective (RTO)</p>
          <p className="mt-1.5 text-xl font-semibold text-stone-900">&lt;= 4 Hours</p>
          <p className="mt-1 text-[11px] text-stone-500">Verified full schema + RLS restore</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-stone-600">Last Restore Drill Status</p>
          <div className="mt-2">
            <AdminStatusBadge tone="verified">Verified (sjw_restore_verify)</AdminStatusBadge>
          </div>
          <p className="mt-1.5 text-[11px] text-stone-500">
            164,109-byte dump • 22 tables • 42 RLS policies
          </p>
        </div>
      </div>

      {data && (
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-sm font-semibold text-stone-900">
            Live Primary Table Row Counts
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-3 md:grid-cols-5">
            {data.tableCounts.map((row) => (
              <div
                key={row.table}
                className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs"
              >
                <span className="truncate font-mono text-[11px] text-stone-700">{row.table}</span>
                <span className="font-semibold text-stone-900">{row.count}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-2 rounded-xl border border-stone-200 bg-white p-5 text-xs leading-relaxed text-stone-700 shadow-xs">
        <h2 className="text-sm font-semibold text-stone-900">Owner Recovery Procedure</h2>
        <ol className="list-decimal space-y-1.5 pl-4">
          <li>Never restore a backup archive directly over the live primary database without first testing in an isolated disposable database.</li>
          <li>Verify schema migrations (`supabase migration list`) match `0001` through `0009+` cleanly.</li>
          <li>Restore logical dump via PostgreSQL `pg_restore` and confirm `is_verified_owner()`, RLS on all 22 tables, and column-level `GRANT` protections are active.</li>
          <li>Confirm Cloudinary asset `secure_url` references in `media_library` match CDN records before re-enabling traffic.</li>
        </ol>
      </section>
    </div>
  );
}

