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
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#141210] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm leading-relaxed text-[#5C534A]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const BADGE_STYLES: Record<string, string> = {
  published: "border-emerald-200 bg-emerald-50 text-emerald-800",
  draft: "border-[#C5A059]/45 bg-[#FBF6EC] text-[#7A591E]",
  archived: "border-[#D6CEC0] bg-[#F3EFE8] text-[#5C534A]",
  in_stock: "border-emerald-200 bg-emerald-50 text-emerald-800",
  out_of_stock: "border-rose-200 bg-rose-50 text-rose-800",
  made_to_order: "border-sky-200 bg-sky-50 text-sky-900",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-800",
  pending: "border-[#C5A059]/45 bg-[#FBF6EC] text-[#7A591E]",
  error: "border-rose-200 bg-rose-50 text-rose-800",
  neutral: "border-[#E8E1D5] bg-[#FAF7F0] text-[#4A433D]",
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
      ? "border-[#C5A059]/45 bg-[#F3ECE0] text-[#141210]"
      : type === "error"
        ? "border-rose-200 bg-rose-50 text-rose-900"
        : "border-[#E8E1D5] bg-white text-[#4A433D]";

  const Icon = type === "success" ? CheckCircle2 : type === "error" ? AlertCircle : Info;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-wrap items-start gap-2.5 rounded-xl border px-4 py-3 text-xs",
        styles,
      )}
    >
      <Icon
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          type === "success" ? "text-[#8A6520]" : undefined,
        )}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold text-[#141210]">{title}</p>}
        <p className={title ? "mt-0.5 leading-relaxed" : "leading-relaxed"}>{message}</p>
      </div>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="shrink-0 font-semibold text-[#722F37] underline underline-offset-2 hover:text-[#141210]"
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
    <div className="rounded-2xl border border-dashed border-[#D6CEC0] bg-white px-6 py-12 text-center">
      <h2 className="font-display text-lg font-semibold text-[#141210]">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5C534A]">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
