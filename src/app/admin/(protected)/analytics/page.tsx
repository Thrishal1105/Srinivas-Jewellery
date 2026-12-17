import {
  AdminAlertBanner,
  AdminPageHeader,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { getAdminDashboardData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const data = await getAdminDashboardData();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Analytics & Catalogue Coverage"
        description="Live database inventory metrics paired with server-side GA4 Data API readiness."
      />

      {!data ? (
        <AdminAlertBanner type="info" message="Supabase environment configuration required." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-stone-600">Published Live Pieces</p>
              <p className="mt-1.5 text-2xl font-semibold text-stone-900">
                {data.stats.publishedProducts}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-stone-600">Drafts Pending Review</p>
              <p className="mt-1.5 text-2xl font-semibold text-stone-900">
                {data.stats.draftProducts}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-stone-600">Missing Approved Telugu</p>
              <p className="mt-1.5 text-2xl font-semibold text-stone-900">
                {data.stats.missingTeluguProducts}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-stone-600">Archived Pieces</p>
              <p className="mt-1.5 text-2xl font-semibold text-stone-900">
                {data.stats.archivedProducts}
              </p>
            </div>
          </div>

          <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-stone-900">
                Google Analytics 4 Telemetry (Visitors, Top Products, WhatsApp Clicks, EN/TE Split)
              </h2>
              <AdminStatusBadge tone="pending">Phase 5 Integration Pending</AdminStatusBadge>
            </div>
            <p className="text-xs leading-relaxed text-stone-600">
              Live database telemetry is active at <code>GET /api/admin/analytics</code>. GA4
              Data API reporting (`visitors`, `whatsapp_enquire_click`, `catalogue_search`,
              `language_switch`, top product slugs, and English vs. Telugu traffic split) will
              populate here in Phase 5 after adding the GA4 property ID and server credentials.
            </p>
          </section>
        </>
      )}
    </div>
  );
}

