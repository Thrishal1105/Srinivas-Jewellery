"use client";

import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function AdminConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
    >
      <div
        className="fixed inset-0 bg-[#141210]/45"
        onClick={() => {
          if (!busy) onCancel();
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E8E1D5] bg-white p-6 shadow-lg">
        <h2
          id="admin-confirm-title"
          className="font-display text-lg font-semibold text-[#141210]"
        >
          {title}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#4A433D]">{description}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outlineDark"
            size="sm"
            disabled={busy}
            onClick={onCancel}
            className="border-[#E8E1D5] text-[#141210]"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={busy}
            onClick={onConfirm}
            className={
              destructive
                ? "bg-rose-700 text-white hover:bg-rose-800"
                : "bg-[#141210] text-[#FAF7F0] hover:bg-[#2A241E]"
            }
          >
            {busy ? "Working..." : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
