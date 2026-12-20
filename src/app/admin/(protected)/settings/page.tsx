import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  DatabaseBackup,
  Globe,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { AdminAlertBanner, AdminPageHeader } from "@/components/admin/AdminSharedUi";
import { AdminSettingsManager } from "@/components/admin/AdminSettingsManager";
import { getAdminSettingsPageData } from "@/server/services/admin-queries";

export const dynamic = "force-dynamic";

const ADVANCED_ITEMS = [
  {
    href: "/admin/seo",
    title: "SEO & website links",
    description: "Check search titles, missing image descriptions and old-link redirects.",
    icon: SearchCheck,
  },
  {
    href: "/admin/analytics",
    title: "Website traffic",
    description: "View visitor activity, popular jewellery and WhatsApp click counts.",
    icon: BarChart3,
  },
  {
    href: "/admin/security",
    title: "Security & sign-in",
    description: "Manage your owner account, authenticator app and password.",
    icon: ShieldCheck,
  },
  {
    href: "/admin/logs",
    title: "Activity history",
    description: "See a timeline of changes made inside your workspace.",
    icon: Activity,
  },
  {
    href: "/admin/backups",
    title: "Backups & recovery",
    description: "Review backup status, recovery targets and restore instructions.",
    icon: DatabaseBackup,
  },
  {
    href: "/admin/imports/external",
    title: "External product import",
    description: "Import drafts only from approved partner catalogue links.",
    icon: Globe,
  },
];

export default async function AdminSettingsPage() {
  const data = await getAdminSettingsPageData();
  return (
    <div className="space-y-8">
      <div>
        <AdminPageHeader
          title="Business settings"
          description="Update your showroom name, logo, phone, WhatsApp, address, opening hours and Google links."
        />
        {!data || !data.settings ? (
          <AdminAlertBanner
            type="info"
            message="Connect your database settings to edit business information."
          />
        ) : (
          <AdminSettingsManager settings={data.settings} mediaLibrary={data.mediaLibrary} />
        )}
      </div>

      {/* Advanced Settings Hub */}
      <section className="space-y-4 border-t border-[#E8E1D5] pt-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#141210]">
            Advanced settings
          </h2>
          <p className="mt-0.5 text-xs text-[#5C534A]">
            Tools used occasionally for search visibility, security, backups and traffic reports.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {ADVANCED_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start gap-3.5 rounded-2xl border border-[#E8E1D5] bg-white p-4 transition-colors hover:border-[#C5A059] hover:bg-[#FFFDF9]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3ECE0] text-[#8A6520]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#141210]">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C534A]">
                    {item.description}
                  </p>
                </div>
                <ArrowUpRight
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6520]/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141210]"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
