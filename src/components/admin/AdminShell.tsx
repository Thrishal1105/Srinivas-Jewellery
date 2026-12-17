"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookOpen,
  Coins,
  DatabaseBackup,
  ExternalLink,
  FileText,
  FolderKanban,
  Gem,
  Globe,
  HardDriveUpload,
  Image as ImageIcon,
  Languages,
  LayoutDashboard,
  LayoutPanelTop,
  Menu,
  MessageSquareQuote,
  Navigation,
  Package,
  SearchCheck,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { AdminStatusBadge } from "@/components/admin/AdminSharedUi";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/materials", label: "Materials", icon: Gem },
      { href: "/admin/categories", label: "Categories & Specs", icon: FolderKanban },
      { href: "/admin/collections", label: "Collections", icon: BookOpen },
      { href: "/admin/media", label: "Media Library", icon: ImageIcon },
    ],
  },
  {
    title: "Storefront & Content",
    items: [
      { href: "/admin/homepage", label: "Homepage", icon: LayoutPanelTop },
      { href: "/admin/pages", label: "Pages", icon: FileText },
      { href: "/admin/navigation", label: "Navigation", icon: Navigation },
      { href: "/admin/translations", label: "Translations", icon: Languages },
    ],
  },
  {
    title: "Rates, Reviews & Imports",
    items: [
      { href: "/admin/metal-rates", label: "Metal Rates", icon: Coins },
      { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote },
      { href: "/admin/imports/bulk", label: "Bulk Import", icon: HardDriveUpload },
      { href: "/admin/imports/external", label: "Authorized Importer", icon: Globe },
    ],
  },
  {
    title: "Operations & Security",
    items: [
      { href: "/admin/seo", label: "SEO & Redirects", icon: SearchCheck },
      { href: "/admin/settings", label: "Business Settings", icon: Settings },
      { href: "/admin/security", label: "Admin Security", icon: ShieldCheck },
      { href: "/admin/logs", label: "Activity Logs", icon: Activity },
      { href: "/admin/backups", label: "Backup & Recovery", icon: DatabaseBackup },
    ],
  },
];

export function AdminShell({
  ownerEmail,
  isAal2Verified,
  isConfigured,
  children,
}: {
  ownerEmail: string | null;
  isAal2Verified: boolean;
  isConfigured: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navContent = (
    <nav aria-label="Admin sections" className="space-y-5 px-3 py-4">
      {ADMIN_NAV_GROUPS.map((group) => (
        <div key={group.title}>
          <p className="px-3 text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
            {group.title}
          </p>
          <ul className="mt-1.5 space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                      active
                        ? "bg-stone-900 text-white"
                        : "text-stone-700 hover:bg-stone-100 hover:text-stone-950",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-clip bg-stone-50 lg:flex-row">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-stone-200 bg-white lg:block">
        <div className="sticky top-0 flex h-screen flex-col overflow-y-auto">
          <div className="border-b border-stone-200 px-5 py-4">
            <Link href="/admin" className="block">
              <p className="text-sm font-semibold text-stone-900">Srinivas Jewellery & Works</p>
              <p className="mt-0.5 text-[11px] text-stone-600">Owner Admin Panel (English)</p>
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto">{navContent}</div>
        </div>
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation menu">
          <div
            className="fixed inset-0 bg-stone-950/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-stone-900">Srinivas Jewellery & Works</p>
                <p className="text-[11px] text-stone-600">Admin Navigation</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close admin menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-stone-200 text-stone-800 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{navContent}</div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-900 hover:bg-stone-100 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                {isAal2Verified ? (
                  <AdminStatusBadge
                    tone="verified"
                    className="max-w-[210px] overflow-hidden sm:max-w-none"
                  >
                    <span className="truncate">
                      TOTP AAL2 Verified{ownerEmail ? ` • ${ownerEmail}` : ""}
                    </span>
                  </AdminStatusBadge>
                ) : (
                  <AdminStatusBadge tone="pending">
                    {isConfigured ? "Verification Required" : "Offline Fixture Mode"}
                  </AdminStatusBadge>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/en"
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 text-xs font-medium text-stone-800 hover:bg-stone-100"
              >
                <span>View Public Store</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              {!isAal2Verified && isConfigured && (
                <Link
                  href="/admin/login"
                  className="inline-flex h-9 items-center rounded-md bg-stone-900 px-3 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  Owner Sign In
                </Link>
              )}
              {(isAal2Verified || ownerEmail) && <AdminSignOutButton />}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
