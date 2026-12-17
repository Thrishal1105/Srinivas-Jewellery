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
  const [isAiDraft, setIsAiDraft] = useState(false);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [batchRunning, setBatchRunning] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const visible = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.statusLabel !== "approved");
  }, [items, filter]);

  const pendingProducts = useMemo(
    () => items.filter((i) => i.entityType === "product" && i.statusLabel !== "approved"),
    [items],
  );

  const openEditor = (item: AdminTranslationItem) => {
    setEditing(item);
    setTitleTe(item.titleTe ?? "");
    setDescriptionTe(item.descriptionTe ?? "");
    setIsApproved(item.statusLabel === "approved");
    setIsAiDraft(false);
    setFeedback(null);
  };

  const handleGenerateDraftForItem = async () => {
    if (!editing) return;
    setTranslating(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleEn: editing.titleEn,
          descriptionEn: editing.descriptionEn ?? null,
          context: editing.label.toLowerCase(),
        }),
      });
      const json = (await res.json()) as {
        draft?: { titleTe: string; descriptionTe: string | null };
        error?: { message?: string };
      };
      if (!res.ok || !json.draft) {
        setFeedback({
          type: "error",
          message: json.error?.message ?? "Unable to generate Gemini Telugu draft.",
        });
        return;
      }
      setTitleTe(json.draft.titleTe);
      setDescriptionTe(json.draft.descriptionTe ?? "");
      setIsApproved(false);
      setIsAiDraft(true);
      setFeedback({
        type: "success",
        message: "Generated Telugu draft. Review it below and click Save Translation.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while requesting Gemini draft.",
      });
    } finally {
      setTranslating(false);
    }
  };

  const handleBatchGenerateProducts = async () => {
    const targets = pendingProducts.slice(0, 5);
    if (targets.length === 0) {
      setFeedback({
        type: "error",
        message: "No pending product translations remain in queue.",
      });
      return;
    }

    setBatchRunning(true);
    setFeedback(null);
    let draftedCount = 0;

    try {
      for (const item of targets) {
        const res = await fetch("/api/admin/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            titleEn: item.titleEn,
            descriptionEn: item.descriptionEn ?? null,
            context: "product",
          }),
        });
        const json = (await res.json()) as {
          draft?: { titleTe: string; descriptionTe: string | null };
          error?: { code?: string; message?: string };
        };
        if (!res.ok || !json.draft) {
          setFeedback({
            type: "error",
            message:
              draftedCount > 0
                ? `Generated ${draftedCount} draft(s), then stopped: ${json.error?.message ?? "Gemini unavailable."}`
                : json.error?.message ?? "Gemini translation service unavailable.",
          });
          if (draftedCount > 0) router.refresh();
          return;
        }

        const saveRes = await saveQuickTranslationAction({
          entityType: item.entityType,
          entityId: item.entityId,
          titleTe: json.draft.titleTe,
          descriptionTe: json.draft.descriptionTe ?? null,
          isAiDraft: true,
          isApproved: false,
        });
        if (!saveRes.ok) {
          setFeedback({
            type: "error",
            message: saveRes.error,
          });
          return;
        }
        draftedCount += 1;
      }

      setFeedback({
        type: "success",
        message: `Generated ${draftedCount} unapproved Telugu product draft(s). Review and approve each before public /te indexing.`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Network error during batch Gemini translation.",
      });
    } finally {
      setBatchRunning(false);
    }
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
      isAiDraft,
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
      message: isApproved
        ? `Saved & approved Telugu translation for "${editing.titleEn}".`
        : `Saved unapproved Telugu draft for "${editing.titleEn}".`,
    });
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <AdminAlertBanner
        type="info"
        title="Bilingual Translation & hreflang Policy"
        message="Items without an approved Telugu translation safely show English fallback copy on /te and emit noindex with symmetrical hreflang omission until approved. Gemini drafts stay unapproved until you manually review and save approval."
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
          disabled={batchRunning || pendingProducts.length === 0}
          onClick={handleBatchGenerateProducts}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 text-[11px] font-medium text-stone-800 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-700" />
          <span>
            {batchRunning
              ? "Generating Drafts..."
              : `Batch Gemini Drafts (${Math.min(5, pendingProducts.length)}/${pendingProducts.length} products)`}
          </span>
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
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outlineDark"
                disabled={translating || saving}
                onClick={handleGenerateDraftForItem}
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                <span>{translating ? "Generating..." : "Gemini Draft"}</span>
              </Button>
              <Button type="button" size="sm" variant="outlineDark" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>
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

