"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-stone-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-stone-900">{title}</h1>
        {description && <p className="mt-1 text-xs leading-relaxed text-stone-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const BADGE_STYLES: Record<string, string> = {
  published: "border-emerald-200 bg-emerald-50 text-emerald-800",
  draft: "border-amber-200 bg-amber-50 text-amber-900",
  archived: "border-stone-300 bg-stone-100 text-stone-700",
  in_stock: "border-emerald-200 bg-emerald-50 text-emerald-800",
  out_of_stock: "border-rose-200 bg-rose-50 text-rose-800",
  made_to_order: "border-sky-200 bg-sky-50 text-sky-900",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-800",
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  error: "border-rose-200 bg-rose-50 text-rose-800",
  neutral: "border-stone-200 bg-stone-100 text-stone-800",
};

export function AdminStatusBadge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: keyof typeof BADGE_STYLES;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        BADGE_STYLES[tone] ?? BADGE_STYLES.neutral,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function AdminAlertBanner({
  type = "info",
  title,
  message,
  actionHref,
  actionLabel,
}: {
  type?: "success" | "error" | "info";
  title?: string;
  message: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  const styles =
    type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : type === "error"
        ? "border-rose-200 bg-rose-50 text-rose-900"
        : "border-stone-200 bg-stone-100 text-stone-800";

  const Icon = type === "success" ? CheckCircle2 : type === "error" ? AlertCircle : Info;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn("flex flex-wrap items-start gap-2.5 rounded-lg border px-4 py-3 text-xs", styles)}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <p className={title ? "mt-0.5 leading-relaxed" : "leading-relaxed"}>{message}</p>
      </div>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="shrink-0 font-semibold underline underline-offset-2 hover:opacity-80"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
      <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-600">{description}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

