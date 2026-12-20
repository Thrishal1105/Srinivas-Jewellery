"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy, ExternalLink, Film, Trash2, X } from "lucide-react";
import type { AdminMediaItem } from "@/server/repositories/admin-repository";
import { AdminConfirmDialog } from "@/components/admin/AdminConfirmDialog";
import { AdminStatusBadge } from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";

export function AdminMediaDrawer({
  item,
  busy,
  onClose,
  onSave,
  onDelete,
}: {
  item: AdminMediaItem | null;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: {
    id: string;
    altTextEn: string | null;
    altTextTe: string | null;
    sourceReference: string | null;
    usagePermission: string;
    isAiGenerated: boolean;
  }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [altEn, setAltEn] = useState(item?.altTextEn ?? "");
  const [altTe, setAltTe] = useState(item?.altTextTe ?? "");
  const [sourceRef, setSourceRef] = useState(item?.sourceReference ?? "");
  const [usagePermission, setUsagePermission] = useState(item?.usagePermission ?? "owner_verified");
  const [isAiGenerated, setIsAiGenerated] = useState(item?.isAiGenerated ?? false);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy && !confirmDelete) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, busy, confirmDelete, onClose]);

  if (!item) return null;

  const usages = item.usages ?? [];
  const fileName = item.cloudinaryPublicId.split("/").pop() || "Media file";
  const fileSizeKb = Math.max(1, Math.round(item.fileSizeBytes / 1024));

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(item.secureUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#141210]/45"
        onClick={() => {
          if (!busy) onClose();
        }}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E8E1D5] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E8E1D5] px-5 py-4">
          <div className="min-w-0 pr-2">
            <h2
              id="media-drawer-title"
              className="truncate font-display text-lg font-semibold text-[#141210]"
            >
              {item.altTextEn || fileName}
            </h2>
            <p className="text-[11px] text-[#6B6157]">
              {item.resourceType === "video" ? "Video" : "Photo"} · {item.fileFormat.toUpperCase()} ·{" "}
              {fileSizeKb >= 1024 ? `${(fileSizeKb / 1024).toFixed(1)} MB` : `${fileSizeKb} KB`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media details"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E8E1D5] text-[#141210] hover:bg-[#FAF7F0]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Larger Preview */}
          <div className="overflow-hidden rounded-2xl border border-[#E8E1D5] bg-[#FAF7F0]">
            {item.resourceType === "video" ? (
              <div className="flex aspect-video items-center justify-center gap-2 text-sm text-[#5C534A]">
                <Film className="h-5 w-5 text-[#8A6520]" aria-hidden="true" />
                <span>Video file ({item.fileFormat.toUpperCase()})</span>
              </div>
            ) : (
              <div className="relative h-64 w-full">
                <Image
                  src={item.secureUrl}
                  alt={item.altTextEn || fileName}
                  fill
                  unoptimized
                  sizes="400px"
                  className="object-contain"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outlineDark"
              size="sm"
              onClick={copyUrl}
              className="rounded-lg border-[#E8E1D5] text-xs text-[#141210]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Copied link</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy link</span>
                </>
              )}
            </Button>
            <a
              href={item.secureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E8E1D5] px-3 text-xs font-medium text-[#141210] hover:bg-[#FAF7F0]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open original</span>
            </a>
          </div>

          {/* Where It Is Used */}
          <div className="rounded-xl border border-[#E8E1D5] bg-[#FAF7F0]/60 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#141210]">Where it is used</p>
              <AdminStatusBadge tone={usages.length > 0 ? "verified" : "neutral"}>
                {usages.length > 0 ? `Used (${usages.length})` : "Unused"}
              </AdminStatusBadge>
            </div>
            {usages.length === 0 ? (
              <p className="mt-1.5 text-[11px] text-[#5C534A]">
                Not currently attached to any jewellery item, category, collection or logo.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {usages.map((u) => (
                  <li key={`${u.kind}-${u.href}`}>
                    <Link
                      href={u.href}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-[#141210] hover:bg-[#F3ECE0]"
                    >
                      <span className="truncate">{u.label}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 text-[#8A6520]" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Editable Title & Description */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onSave({
                id: item.id,
                altTextEn: altEn.trim() || null,
                altTextTe: altTe.trim() || null,
                sourceReference: sourceRef.trim() || null,
                usagePermission: usagePermission.trim() || "owner_verified",
                isAiGenerated,
              });
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-medium text-[#4A433D]">
                Title / description (English)
              </label>
              <input
                value={altEn}
                onChange={(e) => setAltEn(e.target.value)}
                placeholder="e.g. Bridal temple gold haram"
                className="mt-1 h-10 w-full rounded-xl border border-[#E8E1D5] px-3 text-xs text-[#141210]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A433D]">
                Description (Telugu)
              </label>
              <input
                value={altTe}
                onChange={(e) => setAltTe(e.target.value)}
                placeholder="తెలుగు వివరణ"
                className="mt-1 h-10 w-full rounded-xl border border-[#E8E1D5] px-3 text-xs text-[#141210]"
              />
            </div>
            <details className="rounded-xl border border-[#E8E1D5] bg-[#FAF7F0]/40 p-3">
              <summary className="cursor-pointer text-[11px] font-medium text-[#5C534A]">
                More details (source &amp; usage rights)
              </summary>
              <div className="mt-2.5 space-y-2.5">
                <input
                  value={sourceRef}
                  onChange={(e) => setSourceRef(e.target.value)}
                  placeholder="Source note (optional)"
                  className="h-9 w-full rounded-lg border border-[#E8E1D5] bg-white px-2.5 text-xs"
                />
                <input
                  value={usagePermission}
                  onChange={(e) => setUsagePermission(e.target.value)}
                  placeholder="owner_verified"
                  className="h-9 w-full rounded-lg border border-[#E8E1D5] bg-white px-2.5 text-xs"
                />
                <label className="flex items-center gap-2 text-xs text-[#4A433D]">
                  <input
                    type="checkbox"
                    checked={isAiGenerated}
                    onChange={(e) => setIsAiGenerated(e.target.checked)}
                  />
                  <span>AI-generated promotional visual (not for product photos)</span>
                </label>
              </div>
            </details>

            <div className="flex items-center justify-between gap-2 pt-2">
              <Button
                type="button"
                variant="outlineDark"
                size="sm"
                disabled={busy}
                onClick={() => setConfirmDelete(true)}
                className="rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={busy}
                className="rounded-xl bg-[#141210] px-4 text-[#FAF7F0] hover:bg-[#2A241E]"
              >
                {busy ? "Saving..." : "Save details"}
              </Button>
            </div>
          </form>
        </div>
      </aside>

      <AdminConfirmDialog
        open={confirmDelete}
        title={usages.length > 0 ? "Cannot delete file in use" : "Delete this file?"}
        description={
          usages.length > 0
            ? `This file is still used in ${usages.length} place(s). Replace or remove it from those items first before deleting.`
            : "This unused photo or video will be removed from your media library."
        }
        confirmLabel={usages.length > 0 ? "Okay" : "Delete file"}
        destructive={usages.length === 0}
        busy={busy}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false);
          if (usages.length === 0) {
            await onDelete(item.id);
          }
        }}
      />
    </div>
  );
}
