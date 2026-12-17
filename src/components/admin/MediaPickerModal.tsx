"use client";

import React, { useMemo, useState } from "react";
import { Check, Film, Image as ImageIcon, Search, Sparkles, X } from "lucide-react";
import type { AdminMediaItem } from "@/server/repositories/admin-repository";
import { AdminStatusBadge } from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MediaPreviewThumb({
  url,
  alt,
  resourceType,
  className,
}: {
  url: string | null | undefined;
  alt: string;
  resourceType: "image" | "video";
  className?: string;
}) {
  if (!url) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-md border border-stone-200 bg-stone-100 text-stone-400",
          className,
        )}
      >
        {resourceType === "video" ? <Film className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
      </div>
    );
  }

  if (resourceType === "video") {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-md border border-stone-200 bg-stone-900 p-2 text-center text-[10px] text-stone-200",
          className,
        )}
      >
        <Film className="mb-1 h-4 w-4 text-amber-300" />
        <span className="truncate max-w-full">Video Asset</span>
      </div>
    );
  }

  return (
    <div className={cn("overflow-hidden rounded-md border border-stone-200 bg-stone-100", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt} className="h-full w-full object-cover" loading="lazy" />
    </div>
  );
}

export function MediaPickerModal({
  open,
  title = "Select Media Asset",
  mediaLibrary,
  filterType,
  selectedIds,
  multiple = false,
  disallowAiGenerated = false,
  onClose,
  onSelect,
}: {
  open: boolean;
  title?: string;
  mediaLibrary: AdminMediaItem[];
  filterType?: "image" | "video";
  selectedIds: string[];
  multiple?: boolean;
  disallowAiGenerated?: boolean;
  onClose: () => void;
  onSelect: (items: AdminMediaItem[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [localSelected, setLocalSelected] = useState<string[]>(selectedIds);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mediaLibrary.filter((item) => {
      if (filterType && item.resourceType !== filterType) return false;
      if (disallowAiGenerated && item.isAiGenerated) return false;
      if (!q) return true;
      return (
        item.cloudinaryPublicId.toLowerCase().includes(q) ||
        (item.altTextEn ?? "").toLowerCase().includes(q) ||
        item.secureUrl.toLowerCase().includes(q)
      );
    });
  }, [mediaLibrary, filterType, disallowAiGenerated, query]);

  if (!open) return null;

  const toggleItem = (item: AdminMediaItem) => {
    if (!multiple) {
      onSelect([item]);
      onClose();
      return;
    }
    setLocalSelected((prev) =>
      prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id],
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
            {disallowAiGenerated && (
              <p className="mt-0.5 text-[11px] text-stone-600">
                AI-generated showcase assets are hidden here to enforce real product media accuracy.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-stone-200 text-stone-700 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-stone-200 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by asset name, alt text, or URL..."
              className="h-9 w-full rounded-md border border-stone-300 pr-3 pl-9 text-xs"
            />
          </div>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3 md:grid-cols-4">
          {filtered.length === 0 ? (
            <p className="col-span-full py-12 text-center text-xs text-stone-500">
              No matching media assets available in the library.
            </p>
          ) : (
            filtered.map((item) => {
              const isSelected = multiple
                ? localSelected.includes(item.id)
                : selectedIds.includes(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item)}
                  className={cn(
                    "group relative flex flex-col overflow-hidden rounded-lg border text-left transition",
                    isSelected
                      ? "border-stone-900 ring-2 ring-stone-900/20"
                      : "border-stone-200 hover:border-stone-400",
                  )}
                >
                  <MediaPreviewThumb
                    url={item.secureUrl}
                    alt={item.altTextEn || item.cloudinaryPublicId}
                    resourceType={item.resourceType}
                    className="aspect-square w-full rounded-none border-0"
                  />
                  <div className="p-2">
                    <p className="truncate text-[11px] font-medium text-stone-900">
                      {item.altTextEn || item.cloudinaryPublicId}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-1">
                      <span className="text-[10px] text-stone-500 uppercase">
                        {item.fileFormat}
                      </span>
                      {item.isAiGenerated && (
                        <AdminStatusBadge tone="pending" className="px-1.5 py-0 text-[9px]">
                          <Sparkles className="mr-0.5 h-2.5 w-2.5" />
                          AI
                        </AdminStatusBadge>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-stone-900 text-white shadow">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {multiple && (
          <div className="flex items-center justify-end gap-2 border-t border-stone-200 px-5 py-3">
            <Button type="button" variant="outlineDark" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="bg-stone-900 text-white hover:bg-stone-800"
              onClick={() => {
                const picked = mediaLibrary.filter((m) => localSelected.includes(m.id));
                onSelect(picked);
                onClose();
              }}
            >
              Confirm Selection ({localSelected.length})
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

