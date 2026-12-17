"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import type { AdminTranslationItem } from "@/server/repositories/admin-repository";
import { saveQuickTranslationAction } from "@/server/actions/cms-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";

export function AdminTranslationsManager({ items }: { items: AdminTranslationItem[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "pending">("pending");
  const [editing, setEditing] = useState<AdminTranslationItem | null>(null);
  const [titleTe, setTitleTe] = useState("");
  const [descriptionTe, setDescriptionTe] = useState("");
  const [isApproved, setIsApproved] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const visible = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.statusLabel !== "approved");
  }, [items, filter]);

  const openEditor = (item: AdminTranslationItem) => {
    setEditing(item);
    setTitleTe(item.titleTe ?? "");
    setDescriptionTe(item.descriptionTe ?? "");
    setIsApproved(true);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);
    const res = await saveQuickTranslationAction({
      entityType: editing.entityType,
      entityId: editing.entityId,
      titleTe,
      descriptionTe: descriptionTe || null,
      isApproved,
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setEditing(null);
    setFeedback({
      type: "success",
      message: `Saved & approved Telugu translation for "${editing.titleEn}".`,
    });
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <AdminAlertBanner
        type="info"
        title="Bilingual Translation & hreflang Policy"
        message="Items without an approved Telugu translation safely show English fallback copy on /te and emit noindex with symmetrical hreflang omission until approved. Gemini AI draft generation (/api/admin/translate) activates in Phase 5."
      />

      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
              filter === "pending"
                ? "bg-stone-900 text-white"
                : "border border-stone-300 bg-white text-stone-700"
            }`}
          >
            Missing / Pending ({items.filter((i) => i.statusLabel !== "approved").length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
              filter === "all"
                ? "bg-stone-900 text-white"
                : "border border-stone-300 bg-white text-stone-700"
            }`}
          >
            All Entities ({items.length})
          </button>
        </div>
        <button
          type="button"
          disabled
          className="inline-flex h-8 cursor-not-allowed items-center gap-1.5 rounded-md border border-stone-200 bg-stone-100 px-3 text-[11px] font-medium text-stone-400"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Batch Gemini Telugu Draft (Phase 5)</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-3 rounded-xl border border-stone-300 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">
                Translate {editing.label}: {editing.titleEn}
              </h2>
              {editing.descriptionEn && (
                <p className="mt-0.5 text-[11px] text-stone-500">{editing.descriptionEn}</p>
              )}
            </div>
            <Button type="button" size="sm" variant="outlineDark" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Telugu Title (తెలుగు) *</label>
            <input
              required
              value={titleTe}
              onChange={(e) => setTitleTe(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Telugu Description / Subtitle
            </label>
            <textarea
              rows={3}
              value={descriptionTe}
              onChange={(e) => setDescriptionTe(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 p-2.5 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
            <input
              type="checkbox"
              checked={isApproved}
              onChange={(e) => setIsApproved(e.target.checked)}
            />
            <span>Mark Telugu translation as verified & approved</span>
          </label>
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={saving}
              className="bg-stone-900 text-white hover:bg-stone-800"
            >
              {saving ? "Saving..." : "Save Translation"}
            </Button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-xs">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
              <th className="px-4 py-3 font-semibold">Entity</th>
              <th className="py-3 pr-4 font-semibold">English Reference</th>
              <th className="py-3 pr-4 font-semibold">Telugu Title</th>
              <th className="py-3 pr-4 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {visible.map((item) => (
              <tr key={`${item.entityType}-${item.entityId}`}>
                <td className="px-4 py-3">
                  <span className="font-semibold text-stone-900">{item.label}</span>
                  <p className="text-[11px] text-stone-500">{item.slugOrKey}</p>
                </td>
                <td className="py-3 pr-4 text-stone-800">{item.titleEn}</td>
                <td className="py-3 pr-4 text-stone-700">{item.titleTe || "—"}</td>
                <td className="py-3 pr-4">
                  <AdminStatusBadge
                    tone={
                      item.statusLabel === "approved"
                        ? "verified"
                        : item.statusLabel === "missing"
                          ? "error"
                          : "pending"
                    }
                  >
                    {item.statusLabel.replace("_", " ")}
                  </AdminStatusBadge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    type="button"
                    size="sm"
                    variant="outlineDark"
                    className="h-7 text-[11px]"
                    onClick={() => openEditor(item)}
                  >
                    Edit Telugu
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

