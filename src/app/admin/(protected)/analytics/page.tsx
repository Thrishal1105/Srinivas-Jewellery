import {
  AdminAlertBanner,
  AdminPageHeader,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { getGa4TelemetryReport } from "@/lib/analytics/ga4-data";
import { getAdminDashboardData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const [data, ga4] = await Promise.all([
    getAdminDashboardData(),
    getGa4TelemetryReport(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Analytics & Catalogue Coverage"
        description="Live database inventory metrics paired with server-side GA4 Data API reporting."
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
                Google Analytics 4 Telemetry (Last 30 Days)
              </h2>
              <AdminStatusBadge tone={ga4.connected ? "verified" : "pending"}>
                {ga4.connected ? "GA4 Connected" : "GA4 Credentials Pending"}
              </AdminStatusBadge>
            </div>

            {!ga4.connected ? (
              <p className="text-xs leading-relaxed text-stone-600">
                {ga4.message ??
                  "Add NEXT_PUBLIC_GA_MEASUREMENT_ID, GA_PROPERTY_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_PRIVATE_KEY to display live GA4 visitors, WhatsApp enquiries, top product pages, and EN/TE locale splits."}
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  <div className="rounded-lg bg-stone-50 p-3">
                    <p className="text-[11px] font-medium text-stone-500">Active Users</p>
                    <p className="mt-1 text-lg font-semibold text-stone-900">
                      {ga4.activeUsers30d}
                    </p>
                  </div>
                  <div className="rounded-lg bg-stone-50 p-3">
                    <p className="text-[11px] font-medium text-stone-500">Sessions</p>
                    <p className="mt-1 text-lg font-semibold text-stone-900">{ga4.sessions30d}</p>
                  </div>
                  <div className="rounded-lg bg-stone-50 p-3">
                    <p className="text-[11px] font-medium text-stone-500">WhatsApp Clicks</p>
                    <p className="mt-1 text-lg font-semibold text-stone-900">
                      {ga4.whatsappClicks30d}
                    </p>
                  </div>
                  <div className="rounded-lg bg-stone-50 p-3">
                    <p className="text-[11px] font-medium text-stone-500">Searches</p>
                    <p className="mt-1 text-lg font-semibold text-stone-900">{ga4.searches30d}</p>
                  </div>
                  <div className="rounded-lg bg-stone-50 p-3">
                    <p className="text-[11px] font-medium text-stone-500">Wishlist Adds</p>
                    <p className="mt-1 text-lg font-semibold text-stone-900">
                      {ga4.wishlistAdds30d}
                    </p>
                  </div>
                  <div className="rounded-lg bg-stone-50 p-3">
                    <p className="text-[11px] font-medium text-stone-500">EN / TE Views</p>
                    <p className="mt-1 text-sm font-semibold text-stone-900">
                      {ga4.localeSplit.enViews} / {ga4.localeSplit.teViews}
                    </p>
                  </div>
                </div>

                {ga4.topProductPaths.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-stone-200 text-stone-500">
                          <th className="py-2 pr-4 font-semibold">Top Viewed Product Path</th>
                          <th className="py-2 text-right font-semibold">Views (30d)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {ga4.topProductPaths.map((row) => (
                          <tr key={row.path}>
                            <td className="py-2 pr-4 font-mono text-stone-800">{row.path}</td>
                            <td className="py-2 text-right font-semibold text-stone-900">
                              {row.views}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
