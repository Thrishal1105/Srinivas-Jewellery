"use client";

import React, { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminToastBanner({
  type = "success",
  message,
  onDismiss,
  autoDismissMs = 5000,
}: {
  type?: "success" | "error" | "info";
  message: string;
  onDismiss: () => void;
  autoDismissMs?: number;
}) {
  useEffect(() => {
    if (type !== "success" || autoDismissMs <= 0) return;
    const timer = window.setTimeout(onDismiss, autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [type, message, autoDismissMs, onDismiss]);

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
        "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium transition-opacity",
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
      <p className="min-w-0 flex-1 leading-relaxed">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-black/5"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
