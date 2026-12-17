"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AdminAttributeDefinitionItem,
  AdminCategoryItem,
  AdminMediaItem,
} from "@/server/repositories/admin-repository";
import {
  createAttributeDefinitionAction,
  saveCategoryAction,
} from "@/server/actions/catalogue-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import {
  MediaPickerModal,
  MediaPreviewThumb,
} from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

export function AdminCategoriesManager({
  categories,
  attributes,
  mediaLibrary,
}: {
  categories: AdminCategoryItem[];
  attributes: AdminAttributeDefinitionItem[];
  mediaLibrary: AdminMediaItem[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>(categories[0]?.id ?? "new");
  const current = categories.find((c) => c.id === selectedId) ?? null;

  const [slug, setSlug] = useState(current?.slug ?? "");
  const [nameEn, setNameEn] = useState(current?.nameEn ?? "");
  const [nameTe, setNameTe] = useState(current?.nameTe ?? "");
  const [descriptionEn, setDescriptionEn] = useState(current?.descriptionEn ?? "");
  const [descriptionTe, setDescriptionTe] = useState(current?.descriptionTe ?? "");
  const [seoTitleEn, setSeoTitleEn] = useState(current?.seoTitleEn ?? "");
  const [seoDescEn, setSeoDescEn] = useState(current?.seoDescEn ?? "");
  const [imageMediaId, setImageMediaId] = useState<string | null>(current?.imageMediaId ?? null);
  const [displayOrder, setDisplayOrder] = useState(current?.displayOrder ?? 1);
  const [isActive, setIsActive] = useState(current?.isActive ?? true);
  const [bindings, setBindings] = useState<
    Array<{ attributeId: string; isRequired: boolean; displayOrder: number }>
  >(
    current?.attributeBindings.map((b) => ({
      attributeId: b.attributeId,
      isRequired: b.isRequired,
      displayOrder: b.displayOrder,
    })) ?? [],
  );

  // New attribute definition quick form
  const [newAttrKey, setNewAttrKey] = useState("");
  const [newAttrLabel, setNewAttrLabel] = useState("");
  const [newAttrType, setNewAttrType] = useState<"text" | "number" | "enum" | "boolean">("text");
  const [newAttrUnit, setNewAttrUnit] = useState("");

  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const loadCategory = (item: AdminCategoryItem | null) => {
    setFeedback(null);
    if (!item) {
      setSelectedId("new");
      setSlug("");
      setNameEn("");
      setNameTe("");
      setDescriptionEn("");
      setDescriptionTe("");
      setSeoTitleEn("");
      setSeoDescEn("");
      setImageMediaId(null);
      setDisplayOrder(categories.length + 1);
      setIsActive(true);
      setBindings([]);
      return;
    }
    setSelectedId(item.id);
    setSlug(item.slug);
    setNameEn(item.nameEn);
    setNameTe(item.nameTe ?? "");
    setDescriptionEn(item.descriptionEn ?? "");
    setDescriptionTe(item.descriptionTe ?? "");
    setSeoTitleEn(item.seoTitleEn ?? "");
    setSeoDescEn(item.seoDescEn ?? "");
    setImageMediaId(item.imageMediaId);
    setDisplayOrder(item.displayOrder);
    setIsActive(item.isActive);
    setBindings(
      item.attributeBindings.map((b) => ({
        attributeId: b.attributeId,
        isRequired: b.isRequired,
        displayOrder: b.displayOrder,
      })),
    );
  };

  const toggleBinding = (attributeId: string, checked: boolean) => {
    setBindings((prev) =>
      checked
        ? [...prev, { attributeId, isRequired: false, displayOrder: prev.length + 1 }]
        : prev.filter((b) => b.attributeId !== attributeId),
    );
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await saveCategoryAction({
      id: selectedId === "new" ? undefined : selectedId,
      slug,
      nameEn,
      nameTe: nameTe || null,
      descriptionEn: descriptionEn || null,
      descriptionTe: descriptionTe || null,
      imageMediaId,
      seoTitleEn: seoTitleEn || null,
      seoDescEn: seoDescEn || null,
      displayOrder: Number(displayOrder),
      isActive,
      attributeBindings: bindings,
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setSelectedId(res.data.id);
    setFeedback({
      type: "success",
      message: "Category, mega-menu thumbnail, and attribute bindings saved.",
    });
    router.refresh();
  };

  const handleCreateAttrDef = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await createAttributeDefinitionAction({
      key: newAttrKey,
      labelEn: newAttrLabel,
      dataType: newAttrType,
      unit: newAttrUnit || null,
      isFilterable: true,
      displayOrder: attributes.length + 1,
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setNewAttrKey("");
    setNewAttrLabel("");
    setNewAttrUnit("");
    setFeedback({ type: "success", message: `Attribute definition "${res.data.key}" created.` });
    router.refresh();
  };

  const thumbAsset = mediaLibrary.find((m) => m.id === imageMediaId) ?? null;

  return (
    <div className="space-y-6">
      {feedback && <AdminAlertBanner type={feedback.type} message={feedback.message} />}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900">Categories ({categories.length})</h2>
            <Button type="button" size="sm" variant="outlineDark" onClick={() => loadCategory(null)}>
              + New
            </Button>
          </div>
          <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => loadCategory(cat)}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                  selectedId === cat.id
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 hover:bg-stone-50"
                }`}
              >
                <div>
                  <p className="font-semibold">{cat.nameEn}</p>
                  <p className="text-[11px] opacity-75">
                    /{cat.slug} • {cat.attributeBindings.length} specs
                  </p>
                </div>
                <AdminStatusBadge tone={cat.isActive ? "verified" : "archived"}>
                  {cat.isActive ? "Active" : "Hidden"}
                </AdminStatusBadge>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <form
            onSubmit={handleSaveCategory}
            className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
          >
            <h2 className="text-sm font-semibold text-stone-900">
              {selectedId === "new" ? "New Category" : `Edit Category: ${nameEn}`}
            </h2>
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
                <label className="block text-xs font-medium text-stone-700">SEO Title (EN)</label>
                <input
                  value={seoTitleEn}
                  onChange={(e) => setSeoTitleEn(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">SEO Desc (EN)</label>
                <input
                  value={seoDescEn}
                  onChange={(e) => setSeoDescEn(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-lg border border-stone-200 bg-stone-50 p-3">
              <MediaPreviewThumb
                url={thumbAsset?.secureUrl ?? current?.imageUrl}
                alt={nameEn || "Category thumbnail"}
                resourceType="image"
                className="h-14 w-14"
              />
              <div className="flex-1 text-xs">
                <p className="font-medium text-stone-900">Mega-Menu Category Thumbnail</p>
                <p className="text-[11px] text-stone-500">
                  {thumbAsset?.cloudinaryPublicId ?? "No thumbnail assigned"}
                </p>
              </div>
              <Button type="button" size="sm" variant="outlineDark" onClick={() => setPickerOpen(true)}>
                Choose Thumbnail
              </Button>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-stone-900">
                Bound Dynamic Attributes (Shown in Product Form)
              </h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {attributes.map((attr) => {
                  const bound = bindings.find((b) => b.attributeId === attr.id);
                  return (
                    <div
                      key={attr.id}
                      className="flex items-center justify-between rounded-lg border border-stone-200 px-3 py-2 text-xs"
                    >
                      <label className="flex items-center gap-2 font-medium text-stone-800">
                        <input
                          type="checkbox"
                          checked={Boolean(bound)}
                          onChange={(e) => toggleBinding(attr.id, e.target.checked)}
                        />
                        <span>
                          {attr.labelEn} ({attr.dataType})
                        </span>
                      </label>
                      {bound && (
                        <label className="flex items-center gap-1 text-[11px] text-stone-600">
                          <input
                            type="checkbox"
                            checked={bound.isRequired}
                            onChange={(e) =>
                              setBindings((prev) =>
                                prev.map((b) =>
                                  b.attributeId === attr.id
                                    ? { ...b, isRequired: e.target.checked }
                                    : b,
                                ),
                              )
                            }
                          />
                          <span>Req</span>
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Category active on storefront & mega menu</span>
            </label>

            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="bg-stone-900 text-white hover:bg-stone-800"
              >
                {saving ? "Saving..." : "Save Category"}
              </Button>
            </div>
          </form>

          {/* Attribute Definition Builder */}
          <form
            onSubmit={handleCreateAttrDef}
            className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
          >
            <h2 className="text-sm font-semibold text-stone-900">Add New Attribute Definition</h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <input
                required
                value={newAttrKey}
                onChange={(e) => setNewAttrKey(e.target.value)}
                placeholder="key (e.g. hallmark_code)"
                className="h-9 rounded-md border border-stone-300 px-2.5 text-xs"
              />
              <input
                required
                value={newAttrLabel}
                onChange={(e) => setNewAttrLabel(e.target.value)}
                placeholder="Label (EN)"
                className="h-9 rounded-md border border-stone-300 px-2.5 text-xs"
              />
              <select
                value={newAttrType}
                onChange={(e) =>
                  setNewAttrType(e.target.value as "text" | "number" | "enum" | "boolean")
                }
                className="h-9 rounded-md border border-stone-300 bg-white px-2.5 text-xs"
              >
                <option value="text">text</option>
                <option value="number">number</option>
                <option value="enum">enum</option>
                <option value="boolean">boolean</option>
              </select>
              <input
                value={newAttrUnit}
                onChange={(e) => setNewAttrUnit(e.target.value)}
                placeholder="Unit (e.g. g, ct)"
                className="h-9 rounded-md border border-stone-300 px-2.5 text-xs"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" variant="outlineDark" disabled={saving}>
                + Create Attribute
              </Button>
            </div>
          </form>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        title="Select Category Mega-Menu Thumbnail"
        mediaLibrary={mediaLibrary}
        filterType="image"
        selectedIds={imageMediaId ? [imageMediaId] : []}
        onClose={() => setPickerOpen(false)}
        onSelect={(items) => setImageMediaId(items[0]?.id ?? null)}
      />
    </div>
  );
}

