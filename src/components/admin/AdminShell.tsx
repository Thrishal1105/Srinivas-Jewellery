"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Coins,
  ExternalLink,
  FileText,
  Gem,
  HelpCircle,
  Images,
  LayoutGrid,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { getAdminBreadcrumb } from "@/lib/admin/workspace-ui";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefixes: string[];
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    href: "/admin",
    label: "Overview",
    icon: LayoutGrid,
    matchPrefixes: ["/admin"],
  },
  {
    href: "/admin/products",
    label: "Jewellery",
    icon: Gem,
    matchPrefixes: [
      "/admin/products",
      "/admin/materials",
      "/admin/categories",
      "/admin/collections",
      "/admin/imports/bulk",
    ],
  },
  {
    href: "/admin/media",
    label: "Media library",
    icon: Images,
    matchPrefixes: ["/admin/media"],
  },
  {
    href: "/admin/homepage",
    label: "Website content",
    icon: FileText,
    matchPrefixes: [
      "/admin/homepage",
      "/admin/pages",
      "/admin/navigation",
      "/admin/reviews",
      "/admin/translations",
    ],
  },
  {
    href: "/admin/metal-rates",
    label: "Metal rates",
    icon: Coins,
    matchPrefixes: ["/admin/metal-rates"],
  },
  {
    href: "/admin/settings",
    label: "Business settings",
    icon: Settings,
    matchPrefixes: [
      "/admin/settings",
      "/admin/seo",
      "/admin/analytics",
      "/admin/security",
      "/admin/logs",
      "/admin/backups",
      "/admin/imports/external",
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

  const isActive = (item: NavItem) => {
    if (item.href === "/admin") return pathname === "/admin";
    return item.matchPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
  };

  const breadcrumb = getAdminBreadcrumb(pathname);

  const brandBlock = (
    <Link href="/admin" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3">
      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-[#E8E1D5] bg-[#141210]">
        <Image
          src="/images/brand/logo-emblem.webp"
          alt="Srinivas Jewellery & Works"
          fill
          sizes="36px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0">
        <p className="truncate font-display text-sm font-semibold leading-tight text-[#141210]">
          Srinivas
        </p>
        <p className="truncate text-[11px] leading-tight text-[#5C534A]">
          Jewellery &amp; Works
        </p>
      </div>
    </Link>
  );

  const navContent = (
    <div className="flex h-full flex-col">
      <nav aria-label="Primary workspace navigation" className="flex-1 space-y-1 px-3 py-5">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#F3ECE0] text-[#141210]"
                  : "text-[#4A433D] hover:bg-[#FAF7F0] hover:text-[#141210]",
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  active ? "text-[#8A6520]" : "text-[#6B6157]",
                )}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-[#E8E1D5] px-3 py-4">
        <Link
          href="/admin/help"
          onClick={() => setDrawerOpen(false)}
          aria-current={pathname === "/admin/help" ? "page" : undefined}
          className={cn(
            "flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
            pathname === "/admin/help"
              ? "bg-[#F3ECE0] text-[#141210]"
              : "text-[#4A433D] hover:bg-[#FAF7F0] hover:text-[#141210]",
          )}
        >
          <HelpCircle
            className={cn(
              "h-[18px] w-[18px] shrink-0",
              pathname === "/admin/help" ? "text-[#8A6520]" : "text-[#6B6157]",
            )}
            aria-hidden="true"
          />
          <span>Help &amp; support</span>
        </Link>

        {(isAal2Verified || ownerEmail) && <AdminSignOutButton variant="sidebar" />}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-clip bg-[#FAF7F0] lg:flex-row">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E8E1D5] bg-white lg:block">
        <div className="sticky top-0 flex h-screen flex-col">
          <div className="border-b border-[#E8E1D5] px-5 py-4">{brandBlock}</div>
          <div className="flex-1 overflow-y-auto">{navContent}</div>
        </div>
      </aside>

      {/* Mobile / Tablet Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#141210]/45"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8E1D5] px-4 py-3.5">
              {brandBlock}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close workspace menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E1D5] text-[#141210] hover:bg-[#FAF7F0]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{navContent}</div>
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E8E1D5] bg-[#FAF7F0]/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open workspace menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E8E1D5] bg-white text-[#141210] hover:bg-[#F3ECE0] lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <nav aria-label="Breadcrumb" className="min-w-0 truncate text-xs sm:text-sm">
                <span className="hidden text-[#6B6157] sm:inline">{breadcrumb.root}</span>
                <span className="mx-2 hidden text-[#C0B5A3] sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="font-medium text-[#141210]">{breadcrumb.current}</span>
              </nav>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {!isAal2Verified && isConfigured && (
                <Link
                  href="/admin/login"
                  className="inline-flex h-9 items-center rounded-lg bg-[#141210] px-3.5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#2A241E]"
                >
                  Sign in
                </Link>
              )}
              <Link
                href="/en"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E8E1D5] bg-white px-3.5 text-xs font-medium text-[#141210] transition-colors hover:border-[#C5A059] hover:bg-[#FFFDF9]"
              >
                <span>View website</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#6B6157]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
