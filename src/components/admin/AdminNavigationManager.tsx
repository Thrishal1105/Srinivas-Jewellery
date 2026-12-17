"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type {
  AdminCategoryItem,
  AdminMediaItem,
  AdminNavigationItem,
} from "@/server/repositories/admin-repository";
import {
  deleteNavigationItemAction,
  saveNavigationItemAction,
} from "@/server/actions/cms-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

export function AdminNavigationManager({
  items,
  categories,
  mediaLibrary,
}: {
  items: AdminNavigationItem[];
  categories: AdminCategoryItem[];
  mediaLibrary: AdminMediaItem[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "new");
  const current = items.find((i) => i.id === selectedId) ?? null;

  const [location, setLocation] = useState<"header" | "mega_menu" | "footer">(
    current?.location ?? "header",
  );
  const [labelEn, setLabelEn] = useState(current?.labelEn ?? "");
  const [labelTe, setLabelTe] = useState(current?.labelTe ?? "");
  const [href, setHref] = useState(current?.href ?? "/jewellery");
  const [categoryId, setCategoryId] = useState(current?.categoryId ?? "");
  const [imageMediaId, setImageMediaId] = useState<string | null>(current?.imageMediaId ?? null);
  const [displayOrder, setDisplayOrder] = useState(current?.displayOrder ?? 1);
  const [isEnabled, setIsEnabled] = useState(current?.isEnabled ?? true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const loadItem = (item: AdminNavigationItem | null) => {
    setFeedback(null);
    if (!item) {
      setSelectedId("new");
      setLocation("header");
      setLabelEn("");
      setLabelTe("");
      setHref("/jewellery");
      setCategoryId("");
      setImageMediaId(null);
      setDisplayOrder(items.length + 1);
      setIsEnabled(true);
      return;
    }
    setSelectedId(item.id);
    setLocation(item.location);
    setLabelEn(item.labelEn);
    setLabelTe(item.labelTe ?? "");
    setHref(item.href);
    setCategoryId(item.categoryId ?? "");
    setImageMediaId(item.imageMediaId);
    setDisplayOrder(item.displayOrder);
    setIsEnabled(item.isEnabled);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await saveNavigationItemAction({
      id: selectedId === "new" ? undefined : selectedId,
      location,
      labelEn,
      labelTe: labelTe || null,
      href,
      categoryId: categoryId || null,
      imageMediaId,
      displayOrder: Number(displayOrder),
      isEnabled,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setSelectedId(res.data.id);
    setFeedback({ type: "success", message: "Navigation link saved." });
    router.refresh();
  };

  const handleDelete = async () => {
    if (selectedId === "new") return;
    setBusy(true);
    setFeedback(null);
    const res = await deleteNavigationItemAction(selectedId);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    loadItem(null);
    setFeedback({ type: "success", message: "Navigation link removed." });
    router.refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-900">Menu Items ({items.length})</h2>
          <Button type="button" size="sm" variant="outlineDark" onClick={() => loadItem(null)}>
            + Add Link
          </Button>
        </div>
        <div className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => loadItem(item)}
              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                selectedId === item.id
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 hover:bg-stone-50"
              }`}
            >
              <div>
                <p className="font-semibold">{item.labelEn}</p>
                <p className="text-[11px] opacity-75">
                  {item.location} • {item.href}
                </p>
              </div>
              <AdminStatusBadge tone={item.isEnabled ? "verified" : "archived"}>
                {item.isEnabled ? "On" : "Off"}
              </AdminStatusBadge>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-2"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-900">
            {selectedId === "new" ? "Add Navigation Item" : `Edit: ${labelEn}`}
          </h2>
          {selectedId !== "new" && (
            <Button
              type="button"
              size="sm"
              variant="outlineDark"
              disabled={busy}
              onClick={handleDelete}
              className="text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </Button>
          )}
        </div>
        {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">Placement</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value as "header" | "mega_menu" | "footer")}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
            >
              <option value="header">Header Navigation</option>
              <option value="mega_menu">Mega Menu</option>
              <option value="footer">Footer Links</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Display Order</label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Label (English) *</label>
            <input
              required
              value={labelEn}
              onChange={(e) => setLabelEn(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Label (Telugu)</label>
            <input
              value={labelTe}
              onChange={(e) => setLabelTe(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Target Path / URL *</label>
            <input
              required
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="/category/necklaces"
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Linked Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
            >
              <option value="">None</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs">
          <span>Mega-Menu Image ID: {imageMediaId ?? "Uses linked category image / none"}</span>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outlineDark" onClick={() => setPickerOpen(true)}>
              Select Thumbnail
            </Button>
            {imageMediaId && (
              <Button
                type="button"
                size="sm"
                variant="outlineDark"
                onClick={() => setImageMediaId(null)}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
          <input
            type="checkbox"
            checked={isEnabled}
            onChange={(e) => setIsEnabled(e.target.checked)}
          />
          <span>Show this link publicly</span>
        </label>

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={busy}
            className="bg-stone-900 text-white hover:bg-stone-800"
          >
            {busy ? "Saving..." : "Save Navigation Link"}
          </Button>
        </div>
      </form>

      <MediaPickerModal
        open={pickerOpen}
        title="Select Mega-Menu Thumbnail Image"
        mediaLibrary={mediaLibrary}
        filterType="image"
        selectedIds={imageMediaId ? [imageMediaId] : []}
        onClose={() => setPickerOpen(false)}
        onSelect={(picked) => setImageMediaId(picked[0]?.id ?? null)}
      />
    </div>
  );
}

