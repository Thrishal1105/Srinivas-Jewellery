import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Coins,
  FileEdit,
  FileText,
  Gem,
  Images,
  Plus,
  Upload,
} from "lucide-react";
import { AdminAlertBanner, AdminStatusBadge } from "@/components/admin/AdminSharedUi";
import { AdminStatCard } from "@/components/admin/AdminStatCard";
import {
  formatFriendlyAction,
  OVERVIEW_BANNER_IMAGE,
} from "@/lib/admin/workspace-ui";
import { getAdminDashboardData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();

  if (!data) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-semibold text-[#141210]">
          Your jewellery workspace.
        </h1>
        <AdminAlertBanner
          type="info"
          title="Database not connected"
          message="Connect your Supabase settings to view live jewellery counts, photos, and metal rates."
        />
      </div>
    );
  }

  const { stats } = data;
  const latestRateTime = stats.latestMetalRates[0]?.recordedAt;
  const rateStatusValue = latestRateTime
    ? new Date(latestRateTime).toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
      })
    : "Not set";
  const rateStatusHint = latestRateTime
    ? `Updated ${new Date(latestRateTime).toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
      })} IST`
    : "Add today's rates";

  return (
    <div className="space-y-6">
      {/* Compact Welcome Hero Banner */}
      <section className="overflow-hidden rounded-2xl border border-[#2A241E] bg-[#141210] px-6 py-6 text-[#FAF7F0] sm:px-8 sm:py-7">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#C5A059] uppercase">
              Srinivas Jewellery &amp; Works
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-4xl">
              Your jewellery workspace.
            </h1>
            <p className="mt-2 text-sm text-[#FAF7F0]/80">
              Manage your jewellery, photos and website in one place.
            </p>
            <Link
              href="/admin/products/new"
              className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#C5A059] px-5 py-2.5 text-sm font-semibold text-[#141210] transition-colors hover:bg-[#D4B06A]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add jewellery</span>
            </Link>
          </div>

          <div className="relative hidden h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-[#C5A059]/35 bg-[#1F1A16] sm:block md:h-36 md:w-36">
            <Image
              src={OVERVIEW_BANNER_IMAGE}
              alt="Srinivas Jewellery & Works"
              fill
              sizes="144px"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* 4 Live Summary Cards */}
      <section
        aria-label="Workspace summary"
        className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <AdminStatCard
          href="/admin/products?status=published"
          icon={Gem}
          label="Published jewellery"
          value={stats.publishedProducts}
          hint={`${stats.totalProducts} total items`}
        />
        <AdminStatCard
          href="/admin/media"
          icon={Images}
          label="Media files"
          value={stats.mediaCount}
          hint="Photos and videos"
        />
        <AdminStatCard
          href="/admin/products?status=draft"
          icon={FileEdit}
          label="Draft jewellery"
          value={stats.draftProducts}
          hint={
            stats.draftProducts === 0
              ? "All items reviewed"
              : "Waiting to publish"
          }
        />
        <AdminStatCard
          href="/admin/metal-rates"
          icon={Coins}
          label="Metal rates"
          value={rateStatusValue}
          hint={rateStatusHint}
        />
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick actions" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/admin/products/new", label: "Add jewellery", icon: Plus },
          { href: "/admin/media", label: "Upload photos", icon: Upload },
          { href: "/admin/metal-rates", label: "Update metal rates", icon: Coins },
          { href: "/admin/homepage", label: "Edit website", icon: FileText },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-[#E8E1D5] bg-white px-4 py-3 text-sm font-medium text-[#141210] transition-colors hover:border-[#C5A059] hover:bg-[#FFFDF9]"
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 text-[#8A6520]" aria-hidden="true" />
                <span>{action.label}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-[#8A6520]/60" aria-hidden="true" />
            </Link>
          );
        })}
      </section>

      {/* Recently Added Jewellery */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141210]">
              Recently added jewellery
            </h2>
            <p className="text-xs text-[#5C534A]">
              Open an item to update photos, details or availability.
            </p>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex h-9 shrink-0 items-center rounded-lg border border-[#E8E1D5] bg-white px-3.5 text-xs font-medium text-[#141210] hover:border-[#C5A059]"
          >
            All jewellery
          </Link>
        </div>

        {stats.recentProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D6CEC0] bg-white px-6 py-8 text-center">
            <p className="text-sm font-medium text-[#141210]">No jewellery items yet</p>
            <Link
              href="/admin/products/new"
              className="mt-3 inline-flex h-9 items-center rounded-lg bg-[#141210] px-4 text-xs font-semibold text-[#FAF7F0]"
            >
              + Add jewellery
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.recentProducts.map((item) => (
              <Link
                key={item.id}
                href={`/admin/products/${item.id}`}
                className="group overflow-hidden rounded-2xl border border-[#E8E1D5] bg-white transition-colors hover:border-[#C5A059]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3ECE0]">
                  {item.primaryImageUrl ? (
                    <Image
                      src={item.primaryImageUrl}
                      alt={item.titleEn}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#8A6520]/50">
                      <Gem className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="p-3.5">
                  <p className="truncate text-sm font-semibold text-[#141210]">
                    {item.titleEn}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-[#5C534A]">
                      {[item.materialName, item.categoryName].filter(Boolean).join(" · ")}
                    </p>
                    <AdminStatusBadge
                      tone={item.status === "published" ? "published" : "draft"}
                    >
                      {item.status === "published" ? "Live" : "Draft"}
                    </AdminStatusBadge>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* From Your Library & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#141210]">
                From your library
              </h2>
              <p className="text-xs text-[#5C534A]">
                Open a file to see where it appears and make changes.
              </p>
            </div>
            <Link
              href="/admin/media"
              className="inline-flex h-9 shrink-0 items-center rounded-lg border border-[#E8E1D5] bg-white px-3.5 text-xs font-medium text-[#141210] hover:border-[#C5A059]"
            >
              All media
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.recentMedia.map((m) => (
              <Link
                key={m.id}
                href="/admin/media"
                className="group overflow-hidden rounded-xl border border-[#E8E1D5] bg-white transition-colors hover:border-[#C5A059]"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#F3ECE0]">
                  {m.resourceType === "video" ? (
                    <div className="flex h-full items-center justify-center text-xs font-medium text-[#5C534A]">
                      Video
                    </div>
                  ) : (
                    <Image
                      src={m.secureUrl}
                      alt={m.altTextEn || "Jewellery media"}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, 200px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <p className="truncate px-2.5 py-2 text-[11px] font-medium text-[#4A433D]">
                  {m.altTextEn || m.cloudinaryPublicId.split("/").pop() || "Photo"}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E8E1D5] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#141210]">
              Recent activity
            </h2>
            <Link
              href="/admin/logs"
              className="text-xs font-medium text-[#722F37] underline underline-offset-2"
            >
              View all
            </Link>
          </div>
          <div className="mt-3 divide-y divide-[#F0E9DC]">
            {stats.recentLogs.length === 0 ? (
              <p className="py-4 text-xs text-[#5C534A]">No recent updates yet.</p>
            ) : (
              stats.recentLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                  <p className="min-w-0 truncate text-xs font-medium text-[#141210]">
                    {formatFriendlyAction(log.action)}
                  </p>
                  <p className="shrink-0 text-[11px] text-[#6B6157]">
                    {new Date(log.createdAt).toLocaleDateString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
