"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AdminCollectionItem,
  AdminMediaItem,
} from "@/server/repositories/admin-repository";
import { saveCollectionAction } from "@/server/actions/catalogue-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import {
  MediaPickerModal,
  MediaPreviewThumb,
} from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

export function AdminCollectionsManager({
  collections,
  mediaLibrary,
}: {
  collections: AdminCollectionItem[];
  mediaLibrary: AdminMediaItem[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>(collections[0]?.id ?? "new");
  const current = collections.find((c) => c.id === selectedId) ?? null;

  const [slug, setSlug] = useState(current?.slug ?? "");
  const [nameEn, setNameEn] = useState(current?.nameEn ?? "");
  const [nameTe, setNameTe] = useState(current?.nameTe ?? "");
  const [descriptionEn, setDescriptionEn] = useState(current?.descriptionEn ?? "");
  const [descriptionTe, setDescriptionTe] = useState(current?.descriptionTe ?? "");
  const [bannerMediaId, setBannerMediaId] = useState<string | null>(current?.bannerMediaId ?? null);
  const [promoVideoMediaId, setPromoVideoMediaId] = useState<string | null>(
    current?.promoVideoMediaId ?? null,
  );
  const [isFeatured, setIsFeatured] = useState(current?.isFeatured ?? false);
  const [displayOrder, setDisplayOrder] = useState(current?.displayOrder ?? 1);
  const [status, setStatus] = useState<"draft" | "published">(current?.status ?? "draft");
  const [pickerMode, setPickerMode] = useState<"banner" | "video" | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const loadItem = (item: AdminCollectionItem | null) => {
    setFeedback(null);
    if (!item) {
      setSelectedId("new");
      setSlug("");
      setNameEn("");
      setNameTe("");
      setDescriptionEn("");
      setDescriptionTe("");
      setBannerMediaId(null);
      setPromoVideoMediaId(null);
      setIsFeatured(false);
      setDisplayOrder(collections.length + 1);
      setStatus("draft");
      return;
    }
    setSelectedId(item.id);
    setSlug(item.slug);
    setNameEn(item.nameEn);
    setNameTe(item.nameTe ?? "");
    setDescriptionEn(item.descriptionEn ?? "");
    setDescriptionTe(item.descriptionTe ?? "");
    setBannerMediaId(item.bannerMediaId);
    setPromoVideoMediaId(item.promoVideoMediaId);
    setIsFeatured(item.isFeatured);
    setDisplayOrder(item.displayOrder);
    setStatus(item.status);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await saveCollectionAction({
      id: selectedId === "new" ? undefined : selectedId,
      slug,
      nameEn,
      nameTe: nameTe || null,
      descriptionEn: descriptionEn || null,
      descriptionTe: descriptionTe || null,
      bannerMediaId,
      promoVideoMediaId,
      isFeatured,
      displayOrder: Number(displayOrder),
      status,
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setSelectedId(res.data.id);
    setFeedback({ type: "success", message: "Collection saved and storefront revalidated." });
    router.refresh();
  };

  const bannerAsset = mediaLibrary.find((m) => m.id === bannerMediaId) ?? null;
  const videoAsset = mediaLibrary.find((m) => m.id === promoVideoMediaId) ?? null;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-900">Collections ({collections.length})</h2>
          <Button type="button" size="sm" variant="outlineDark" onClick={() => loadItem(null)}>
            + New
          </Button>
        </div>
        <div className="space-y-2">
          {collections.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => loadItem(c)}
              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                selectedId === c.id
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 hover:bg-stone-50"
              }`}
            >
              <div>
                <p className="font-semibold">{c.nameEn}</p>
                <p className="text-[11px] opacity-75">
                  /{c.slug} • {c.productCount} item(s)
                </p>
              </div>
              <AdminStatusBadge tone={c.status}>
                {c.status === "published" ? "Published" : "Draft"}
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
          {selectedId === "new" ? "New Collection" : `Edit Collection: ${nameEn}`}
        </h2>
        {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">Name (EN) *</label>
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Name (TE)</label>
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">Order</label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 px-2.5 text-xs"
              />
            </div>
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

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3">
            <MediaPreviewThumb
              url={bannerAsset?.secureUrl ?? current?.bannerUrl}
              alt={nameEn || "Banner"}
              resourceType="image"
              className="h-12 w-12"
            />
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-medium text-stone-900">Banner Image</p>
              <Button
                type="button"
                size="sm"
                variant="outlineDark"
                className="mt-1 h-7 text-[11px]"
                onClick={() => setPickerMode("banner")}
              >
                Select Banner
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3">
            <MediaPreviewThumb
              url={videoAsset?.secureUrl ?? current?.promoVideoUrl}
              alt="Promo video"
              resourceType="video"
              className="h-12 w-12"
            />
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-medium text-stone-900">Promo Video (Pre-Rendered)</p>
              <Button
                type="button"
                size="sm"
                variant="outlineDark"
                className="mt-1 h-7 text-[11px]"
                onClick={() => setPickerMode("video")}
              >
                Select Video
              </Button>
            </div>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
          />
          <span>Feature collection on Homepage showcase</span>
        </label>

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={saving}
            className="bg-stone-900 text-white hover:bg-stone-800"
          >
            {saving ? "Saving..." : "Save Collection"}
          </Button>
        </div>
      </form>

      <MediaPickerModal
        open={pickerMode !== null}
        title={pickerMode === "video" ? "Select Pre-Rendered Promo Video" : "Select Collection Banner"}
        mediaLibrary={mediaLibrary}
        filterType={pickerMode === "video" ? "video" : "image"}
        selectedIds={
          pickerMode === "video"
            ? promoVideoMediaId
              ? [promoVideoMediaId]
              : []
            : bannerMediaId
              ? [bannerMediaId]
              : []
        }
        onClose={() => setPickerMode(null)}
        onSelect={(items) => {
          if (pickerMode === "video") {
            setPromoVideoMediaId(items[0]?.id ?? null);
          } else {
            setBannerMediaId(items[0]?.id ?? null);
          }
        }}
      />
    </div>
  );
}

