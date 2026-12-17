"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AdminMaterialItem,
  AdminMediaItem,
} from "@/server/repositories/admin-repository";
import { saveMaterialAction } from "@/server/actions/catalogue-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import {
  MediaPickerModal,
  MediaPreviewThumb,
} from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

export function AdminMaterialsManager({
  materials,
  mediaLibrary,
}: {
  materials: AdminMaterialItem[];
  mediaLibrary: AdminMediaItem[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>(materials[0]?.id ?? "new");
  const current = materials.find((m) => m.id === selectedId) ?? null;

  const [slug, setSlug] = useState(current?.slug ?? "");
  const [nameEn, setNameEn] = useState(current?.nameEn ?? "");
  const [nameTe, setNameTe] = useState(current?.nameTe ?? "");
  const [descriptionEn, setDescriptionEn] = useState(current?.descriptionEn ?? "");
  const [descriptionTe, setDescriptionTe] = useState(current?.descriptionTe ?? "");
  const [coverMediaId, setCoverMediaId] = useState<string | null>(current?.coverMediaId ?? null);
  const [displayOrder, setDisplayOrder] = useState(current?.displayOrder ?? 1);
  const [isActive, setIsActive] = useState(current?.isActive ?? true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const loadItem = (item: AdminMaterialItem | null) => {
    setFeedback(null);
    if (!item) {
      setSelectedId("new");
      setSlug("");
      setNameEn("");
      setNameTe("");
      setDescriptionEn("");
      setDescriptionTe("");
      setCoverMediaId(null);
      setDisplayOrder(materials.length + 1);
      setIsActive(true);
      return;
    }
    setSelectedId(item.id);
    setSlug(item.slug);
    setNameEn(item.nameEn);
    setNameTe(item.nameTe ?? "");
    setDescriptionEn(item.descriptionEn ?? "");
    setDescriptionTe(item.descriptionTe ?? "");
    setCoverMediaId(item.coverMediaId);
    setDisplayOrder(item.displayOrder);
    setIsActive(item.isActive);
  };

  const coverAsset = mediaLibrary.find((m) => m.id === coverMediaId) ?? null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await saveMaterialAction({
      id: selectedId === "new" ? undefined : selectedId,
      slug,
      nameEn,
      nameTe: nameTe || null,
      descriptionEn: descriptionEn || null,
      descriptionTe: descriptionTe || null,
      coverMediaId,
      displayOrder: Number(displayOrder),
      isActive,
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setSelectedId(res.data.id);
    setFeedback({ type: "success", message: "Material saved and catalogue cache revalidated." });
    router.refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-900">Jewellery Types</h2>
          <Button type="button" size="sm" variant="outlineDark" onClick={() => loadItem(null)}>
            + New
          </Button>
        </div>
        <div className="space-y-2">
          {materials.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => loadItem(m)}
              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs ${
                selectedId === m.id
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 hover:bg-stone-50"
              }`}
            >
              <div>
                <p className="font-semibold">{m.nameEn}</p>
                <p className="text-[11px] opacity-75">/{m.slug} • Order {m.displayOrder}</p>
              </div>
              <AdminStatusBadge tone={m.isActive ? "verified" : "archived"}>
                {m.isActive ? "Active" : "Hidden"}
              </AdminStatusBadge>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-2"
      >
        <h2 className="text-sm font-semibold text-stone-900">
          {selectedId === "new" ? "Create Material" : `Edit Material: ${nameEn}`}
        </h2>
        {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">Name (English) *</label>
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Name (Telugu)</label>
            <input
              value={nameTe}
              onChange={(e) => setNameTe(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Slug *</label>
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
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
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">Description (EN)</label>
            <textarea
              rows={3}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 p-2.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Description (TE)</label>
            <textarea
              rows={3}
              value={descriptionTe}
              onChange={(e) => setDescriptionTe(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 p-2.5 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-stone-200 bg-stone-50 p-3">
          <MediaPreviewThumb
            url={coverAsset?.secureUrl ?? current?.coverUrl}
            alt={nameEn || "Cover"}
            resourceType="image"
            className="h-14 w-14"
          />
          <div className="flex-1 text-xs">
            <p className="font-medium text-stone-900">Cover Image</p>
            <p className="text-[11px] text-stone-500">
              {coverAsset?.cloudinaryPublicId ?? "No cover image selected"}
            </p>
          </div>
          <Button type="button" size="sm" variant="outlineDark" onClick={() => setPickerOpen(true)}>
            Select Image
          </Button>
          {coverMediaId && (
            <Button
              type="button"
              size="sm"
              variant="outlineDark"
              onClick={() => setCoverMediaId(null)}
            >
              Clear
            </Button>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <span>Active on public storefront</span>
        </label>

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={saving}
            className="bg-stone-900 text-white hover:bg-stone-800"
          >
            {saving ? "Saving..." : "Save Material"}
          </Button>
        </div>
      </form>

      <MediaPickerModal
        open={pickerOpen}
        title="Select Material Cover Image"
        mediaLibrary={mediaLibrary}
        filterType="image"
        selectedIds={coverMediaId ? [coverMediaId] : []}
        onClose={() => setPickerOpen(false)}
        onSelect={(items) => setCoverMediaId(items[0]?.id ?? null)}
      />
    </div>
  );
}

