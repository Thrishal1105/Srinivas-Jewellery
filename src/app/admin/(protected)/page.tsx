import Link from "next/link";
import { AdminAlertBanner, AdminPageHeader, AdminStatusBadge } from "@/components/admin/AdminSharedUi";
import { getAdminDashboardData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

const METAL_LABEL_MAP: Record<string, string> = {
  gold_22k: "22K (916) Gold",
  gold_24k: "24K Gold",
  silver: "Silver",
};

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();

  if (!data) {
    return (
      <div>
        <AdminPageHeader
          title="Dashboard"
          description="Srinivas Jewellery & Works — Owner Administration Workspace"
        />
        <AdminAlertBanner
          type="info"
          title="Offline Fixture Mode"
          message="Supabase environment variables are not configured in this environment. Connect NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY to load live catalogue metrics."
        />
      </div>
    );
  }

  const { stats } = data;
  const kpiCards = [
    { label: "Total Catalogue", value: stats.totalProducts, hint: `${stats.archivedProducts} archived` },
    { label: "Published Live", value: stats.publishedProducts, hint: `${stats.draftProducts} in draft review` },
    { label: "In Stock", value: stats.inStockCount, hint: `${stats.madeToOrderCount} made to order` },
    { label: "Out of Stock", value: stats.outOfStockCount, hint: "Enquiry option active" },
    { label: "Categories", value: stats.categoriesCount, hint: "Active category taxonomy" },
    { label: "Collections", value: stats.collectionsCount, hint: "Curated showcases" },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Owner Dashboard"
        description="Live inventory counts, daily manual metal rates, Telugu coverage, and recent owner activity."
        actions={
          <>
            <Link
              href="/admin/products/new"
              className="inline-flex h-9 items-center rounded-md bg-stone-900 px-3.5 text-xs font-semibold text-white hover:bg-stone-800"
            >
              + Add Product
            </Link>
            <Link
              href="/admin/metal-rates"
              className="inline-flex h-9 items-center rounded-md border border-stone-300 bg-white px-3.5 text-xs font-semibold text-stone-900 hover:bg-stone-100"
            >
              Update Metal Rates
            </Link>
          </>
        }
      />

      {stats.missingTeluguProducts > 0 && (
        <AdminAlertBanner
          type="info"
          title="Telugu Translation Review Backlog"
          message={`${stats.missingTeluguProducts} non-archived product(s) are missing an approved Telugu translation. Public /te pages safely fall back with noindex until approved.`}
          actionHref="/admin/translations"
          actionLabel="Review Translations"
        />
      )}

      <section aria-label="Inventory metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((card) => (
          <div key={card.label} className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-stone-600">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">{card.value}</p>
            <p className="mt-1 text-[11px] text-stone-500">{card.hint}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Active Daily Metal Rates</h2>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Displayed publicly only inside the homepage announcement bar (per gram, INR).
              </p>
            </div>
            <Link href="/admin/metal-rates" className="text-xs font-medium text-stone-800 underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {stats.latestMetalRates.length === 0 ? (
              <p className="text-xs text-stone-500">No manual metal rates recorded yet.</p>
            ) : (
              stats.latestMetalRates.map((rate) => (
                <div
                  key={rate.id}
                  className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-stone-900">
                      {METAL_LABEL_MAP[rate.metalType] ?? rate.metalType}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      Updated{" "}
                      {new Date(rate.recordedAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}{" "}
                      IST
                    </p>
                  </div>
                  <p className="font-semibold text-stone-900">
                    ₹{rate.rateInr.toLocaleString("en-IN")} / g
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Storefront Traffic & Engagement</h2>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Visitors, popular products, and WhatsApp enquiry clicks.
              </p>
            </div>
            <AdminStatusBadge tone="pending">Phase 5 Pending</AdminStatusBadge>
          </div>
          <div className="mt-4 rounded-lg border border-dashed border-stone-300 bg-stone-50 p-4 text-xs leading-relaxed text-stone-700">
            <p className="font-semibold text-stone-900">GA4 Data API Integration Ready</p>
            <p className="mt-1">
              Server-side Google Analytics 4 telemetry (`/api/admin/analytics`) connects in Phase 5
              once the GA4 property ID and service-account credentials are configured. Zero
              synthetic traffic numbers are displayed before activation.
            </p>
            <Link
              href="/admin/analytics"
              className="mt-3 inline-block font-semibold text-stone-900 underline"
            >
              Open Analytics Module
            </Link>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-stone-900">Recent Owner Activity Logs</h2>
          <Link href="/admin/logs" className="text-xs font-medium text-stone-800 underline">
            View All Logs
          </Link>
        </div>
        {stats.recentLogs.length === 0 ? (
          <p className="mt-4 text-xs text-stone-500">No audit log events recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-3 font-medium">Action</th>
                  <th className="py-2 pr-3 font-medium">Entity</th>
                  <th className="py-2 pr-3 font-medium">Actor</th>
                  <th className="py-2 font-medium">Timestamp (IST)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.recentLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-3 font-medium text-stone-900">{log.action}</td>
                    <td className="py-2.5 pr-3 text-stone-700">{log.entityType}</td>
                    <td className="py-2.5 pr-3 text-stone-600">{log.actorName}</td>
                    <td className="py-2.5 text-stone-500">
                      {new Date(log.createdAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
