"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminPageItem } from "@/server/repositories/admin-repository";
import { savePageAction } from "@/server/actions/cms-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { Button } from "@/components/ui/button";

export function AdminPagesManager({ pages }: { pages: AdminPageItem[] }) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState(pages[0]?.slug ?? "about");
  const [locale, setLocale] = useState<"en" | "te">("en");
  const page = pages.find((p) => p.slug === selectedSlug) ?? pages[0] ?? null;

  const initTranslation = (p: AdminPageItem | null, loc: "en" | "te") => {
    const tr = p?.translations[loc];
    return {
      title: tr?.title ?? "",
      seoTitle: tr?.seoTitle ?? "",
      seoDescription: tr?.seoDescription ?? "",
      isApproved: tr?.isApproved ?? true,
      contentJsonText: JSON.stringify(tr?.contentJson ?? {}, null, 2),
    };
  };

  const [status, setStatus] = useState<"draft" | "published">(page?.status ?? "published");
  const [formState, setFormState] = useState(() => initTranslation(page, "en"));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const selectPageAndLocale = (slug: string, loc: "en" | "te") => {
    const nextPage = pages.find((p) => p.slug === slug) ?? null;
    setSelectedSlug(slug);
    setLocale(loc);
    setStatus(nextPage?.status ?? "published");
    setFormState(initTranslation(nextPage, loc));
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!page) return;
    setFeedback(null);

    let parsedJson: Record<string, unknown>;
    try {
      const candidate = JSON.parse(formState.contentJsonText);
      if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
        throw new Error("Structured content must be a JSON object.");
      }
      parsedJson = candidate as Record<string, unknown>;
    } catch {
      setFeedback({
        type: "error",
        message: "Content JSON must be valid object syntax (e.g. {\"headline\": \"...\"}).",
      });
      return;
    }

    setSaving(true);
    const res = await savePageAction({
      pageId: page.id,
      status,
      locale,
      title: formState.title,
      contentJson: parsedJson,
      seoTitle: formState.seoTitle || null,
      seoDescription: formState.seoDescription || null,
      isApproved: formState.isApproved,
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setFeedback({
      type: "success",
      message: `Saved ${locale.toUpperCase()} content for /${page.slug}.`,
    });
    router.refresh();
  };

  if (!page) {
    return (
      <AdminAlertBanner type="info" message="No CMS pages seeded yet in public.pages." />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-4">
      <div className="space-y-2 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        <h2 className="text-sm font-semibold text-stone-900">Static & Legal Pages</h2>
        {pages.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPageAndLocale(p.slug, locale)}
            className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
              p.slug === selectedSlug
                ? "border-stone-900 bg-stone-900 text-white"
                : "border-stone-200 hover:bg-stone-50"
            }`}
          >
            <span className="font-medium capitalize">/{p.slug}</span>
            <AdminStatusBadge tone={p.status}>{p.status}</AdminStatusBadge>
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div className="flex gap-2">
            {(["en", "te"] as const).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => selectPageAndLocale(selectedSlug, loc)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  locale === loc
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                {loc === "en" ? "English" : "Telugu (తెలుగు)"}
              </button>
            ))}
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            aria-label="Page publication status"
            className="h-9 rounded-md border border-stone-300 bg-white px-2.5 text-xs"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

        <div>
          <label className="block text-xs font-medium text-stone-700">Page Title *</label>
          <input
            required
            value={formState.title}
            onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))}
            className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">SEO Title</label>
            <input
              value={formState.seoTitle}
              onChange={(e) => setFormState((s) => ({ ...s, seoTitle: e.target.value }))}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">SEO Description</label>
            <input
              value={formState.seoDescription}
              onChange={(e) => setFormState((s) => ({ ...s, seoDescription: e.target.value }))}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700">
            Structured Page Content (JSON)
          </label>
          <textarea
            rows={10}
            value={formState.contentJsonText}
            onChange={(e) => setFormState((s) => ({ ...s, contentJsonText: e.target.value }))}
            className="mt-1 w-full rounded-md border border-stone-300 bg-stone-50 p-3 font-mono text-xs"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
          <input
            type="checkbox"
            checked={formState.isApproved}
            onChange={(e) => setFormState((s) => ({ ...s, isApproved: e.target.checked }))}
          />
          <span>Translation verified & approved for indexing</span>
        </label>

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={saving}
            className="bg-stone-900 text-white hover:bg-stone-800"
          >
            {saving ? "Saving..." : "Save Page"}
          </Button>
        </div>
      </form>
    </div>
  );
}

