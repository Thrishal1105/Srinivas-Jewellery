"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
import type {
  AdminHomepageSectionItem,
  AdminMediaItem,
} from "@/server/repositories/admin-repository";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

export function AdminHomepageManager({
  sections: initialSections,
  mediaLibrary,
}: {
  sections: AdminHomepageSectionItem[];
  mediaLibrary: AdminMediaItem[];
}) {
  const router = useRouter();
  const [sections, setSections] = useState<AdminHomepageSectionItem[]>(initialSections);
  const [expandedKey, setExpandedKey] = useState<string | null>(
    initialSections[0]?.sectionKey ?? null,
  );
  const [pickerSectionKey, setPickerSectionKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setSections(
      copy.map((item, idx) => ({
        ...item,
        displayOrder: idx + 1,
      })),
    );
  };

  const updateField = <K extends keyof AdminHomepageSectionItem>(
    key: string,
    field: K,
    value: AdminHomepageSectionItem[K],
  ) => {
    setSections((prev) =>
      prev.map((s) => (s.sectionKey === key ? { ...s, [field]: value } : s)),
    );
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/homepage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections: sections.map((s, idx) => ({
            sectionKey: s.sectionKey,
            displayOrder: idx + 1,
            isEnabled: s.isEnabled,
            titleEn: s.titleEn ?? null,
            titleTe: s.titleTe ?? null,
            subtitleEn: s.subtitleEn ?? null,
            subtitleTe: s.subtitleTe ?? null,
            mediaId: s.mediaId ?? null,
            contentJson: s.contentJson ?? {},
          })),
        }),
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: { message?: string } };
        setFeedback({ type: "error", message: json.error?.message ?? "Failed to update homepage." });
        return;
      }
      setFeedback({
        type: "success",
        message: "Homepage section order, visibility, and content saved & revalidated.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Network error while saving homepage sections." });
    } finally {
      setSaving(false);
    }
  };

  const pickerSection = sections.find((s) => s.sectionKey === pickerSectionKey) ?? null;

  return (
    <div className="space-y-5">
      <AdminAlertBanner
        type="info"
        title="Predefined Homepage Structure"
        message="Sections 3–14 are editable, reorderable, and toggleable here. Structural Sections 1 (Metal Rate Bar), 2 (Header/Mega Menu), 15 (Footer), and 16 (Floating WhatsApp) are managed via Metal Rates, Navigation, and Business Settings."
      />

      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          disabled={saving}
          onClick={handleSaveAll}
          className="bg-stone-900 text-white hover:bg-stone-800"
        >
          {saving ? "Saving Homepage..." : "Save All Homepage Changes"}
        </Button>
      </div>

      <div className="space-y-3">
        {sections.map((sec, idx) => {
          const isOpen = expandedKey === sec.sectionKey;
          return (
            <div
              key={sec.sectionKey}
              className="rounded-xl border border-stone-200 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-stone-100 text-xs font-semibold text-stone-800">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-stone-900">
                      {sec.titleEn || sec.sectionKey}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      Key: {sec.sectionKey} • Type: {sec.sectionType}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <AdminStatusBadge tone={sec.isEnabled ? "verified" : "archived"}>
                    {sec.isEnabled ? "Visible" : "Hidden"}
                  </AdminStatusBadge>
                  <label className="inline-flex items-center gap-1.5 rounded border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-800">
                    <input
                      type="checkbox"
                      checked={sec.isEnabled}
                      onChange={(e) =>
                        updateField(sec.sectionKey, "isEnabled", e.target.checked)
                      }
                    />
                    <span>Enabled</span>
                  </label>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    aria-label={`Move ${sec.sectionKey} up`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label={`Move ${sec.sectionKey} down`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outlineDark"
                    className="h-8 text-xs"
                    onClick={() =>
                      setExpandedKey(isOpen ? null : sec.sectionKey)
                    }
                  >
                    {isOpen ? "Hide Editor" : "Edit Copy"}
                  </Button>
                </div>
              </div>

              {isOpen && (
                <div className="space-y-3 border-t border-stone-200 bg-stone-50 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-stone-700">
                        Section Title (EN)
                      </label>
                      <input
                        value={sec.titleEn ?? ""}
                        onChange={(e) =>
                          updateField(sec.sectionKey, "titleEn", e.target.value)
                        }
                        className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700">
                        Section Title (TE)
                      </label>
                      <input
                        value={sec.titleTe ?? ""}
                        onChange={(e) =>
                          updateField(sec.sectionKey, "titleTe", e.target.value)
                        }
                        className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700">
                        Subtitle / Copy (EN)
                      </label>
                      <textarea
                        rows={2}
                        value={sec.subtitleEn ?? ""}
                        onChange={(e) =>
                          updateField(sec.sectionKey, "subtitleEn", e.target.value)
                        }
                        className="mt-1 w-full rounded-md border border-stone-300 bg-white p-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700">
                        Subtitle / Copy (TE)
                      </label>
                      <textarea
                        rows={2}
                        value={sec.subtitleTe ?? ""}
                        onChange={(e) =>
                          updateField(sec.sectionKey, "subtitleTe", e.target.value)
                        }
                        className="mt-1 w-full rounded-md border border-stone-300 bg-white p-2.5 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-stone-600">
                      Media ID: {sec.mediaId ?? "Default / None"}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outlineDark"
                        onClick={() => setPickerSectionKey(sec.sectionKey)}
                      >
                        Choose Media Asset
                      </Button>
                      {sec.mediaId && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outlineDark"
                          onClick={() => updateField(sec.sectionKey, "mediaId", null)}
                        >
                          Clear Media
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <MediaPickerModal
        open={pickerSectionKey !== null}
        title="Select Section Banner / Video Asset"
        mediaLibrary={mediaLibrary}
        selectedIds={pickerSection?.mediaId ? [pickerSection.mediaId] : []}
        onClose={() => setPickerSectionKey(null)}
        onSelect={(items) => {
          if (pickerSectionKey) {
            updateField(pickerSectionKey, "mediaId", items[0]?.id ?? null);
          }
        }}
      />
    </div>
  );
}

