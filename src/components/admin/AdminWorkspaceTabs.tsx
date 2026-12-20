"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface WorkspaceTabItem {
  href: string;
  label: string;
  matchExact?: boolean;
}

export const JEWELLERY_WORKSPACE_TABS: WorkspaceTabItem[] = [
  { href: "/admin/products", label: "All jewellery", matchExact: true },
  { href: "/admin/materials", label: "Materials" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/collections", label: "Collections" },
];

export const WEBSITE_CONTENT_TABS: WorkspaceTabItem[] = [
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/pages", label: "Website pages" },
  { href: "/admin/navigation", label: "Menu" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/translations", label: "Translations" },
];

export function AdminWorkspaceTabs({
  tabs,
  ariaLabel,
  rightAction,
}: {
  tabs: WorkspaceTabItem[];
  ariaLabel: string;
  rightAction?: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-[#E8E1D5] pb-3 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label={ariaLabel} className="flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const active = tab.matchExact
            ? pathname === tab.href
            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-[38px] items-center rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                active
                  ? "bg-[#141210] text-[#FAF7F0]"
                  : "border border-[#E8E1D5] bg-white text-[#4A433D] hover:bg-[#F3ECE0] hover:text-[#141210]",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      {rightAction && <div className="flex flex-wrap items-center gap-2">{rightAction}</div>}
    </div>
  );
}
