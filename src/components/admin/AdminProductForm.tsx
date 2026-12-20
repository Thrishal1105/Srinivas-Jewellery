"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Film,
  ImagePlus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  AdminCategoryItem,
  AdminCollectionItem,
  AdminMaterialItem,
  AdminMediaItem,
  AdminProductDetail,
} from "@/server/repositories/admin-repository";
import { adminCreateProductSchema } from "@/lib/validation/admin";
import {
  archiveProductAction,
  restoreProductAction,
} from "@/server/actions/catalogue-actions";
import {
  AdminAlertBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminSharedUi";
import { AdminToastBanner } from "@/components/admin/AdminToastBanner";
import {
  MediaPickerModal,
  MediaPreviewThumb,
} from "@/components/admin/MediaPickerModal";
import { Button } from "@/components/ui/button";

interface ProductFormState {
  sku: string;
  slug: string;
  materialId: string;
  categoryId: string;
  occasion: string;
  purityCode: string;
  weightGrams: string;
  availabilityStatus: "in_stock" | "out_of_stock" | "made_to_order";
  isFeatured: boolean;
  isBestseller: boolean;
  titleEn: string;
  descriptionEn: string;
  seoTitleEn: string;
  seoDescriptionEn: string;
  titleTe: string;
  descriptionTe: string;
  seoTitleTe: string;
  seoDescriptionTe: string;
  isAiDraftTe: boolean;
  isApprovedTe: boolean;
}

interface AttachedMediaRow {
  mediaId: string;
  mediaRole: "image" | "video";
  isPrimary: boolean;
  sortOrder: number;
  altTextOverrideEn: string;
  altTextOverrideTe: string;
  secureUrl: string;
  cloudinaryPublicId: string;
}

function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminProductForm({
  initialProduct,
  materials,
  categories,
  collections,
  mediaLibrary,
}: {
  initialProduct?: AdminProductDetail | null;
  materials: AdminMaterialItem[];
  categories: AdminCategoryItem[];
  collections: AdminCollectionItem[];
  mediaLibrary: AdminMediaItem[];
}) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const {
    register,
    control,
    setValue,
    getValues,
    formState: { isSubmitting, isDirty },
  } = useForm<ProductFormState>({
    defaultValues: {
      sku: initialProduct?.sku ?? "",
      slug: initialProduct?.slug ?? "",
      materialId: initialProduct?.materialId ?? materials[0]?.id ?? "",
      categoryId: initialProduct?.categoryId ?? categories[0]?.id ?? "",
      occasion: initialProduct?.occasion ?? "",
      purityCode: initialProduct?.purityCode ?? "",
      weightGrams: initialProduct?.weightGrams ? String(initialProduct.weightGrams) : "",
      availabilityStatus: initialProduct?.availabilityStatus ?? "in_stock",
      isFeatured: initialProduct?.isFeatured ?? false,
      isBestseller: initialProduct?.isBestseller ?? false,
      titleEn: initialProduct?.translations.en.title ?? "",
      descriptionEn: initialProduct?.translations.en.description ?? "",
      seoTitleEn: initialProduct?.translations.en.seoTitle ?? "",
      seoDescriptionEn: initialProduct?.translations.en.seoDescription ?? "",
      titleTe: initialProduct?.translations.te.title ?? "",
      descriptionTe: initialProduct?.translations.te.description ?? "",
      seoTitleTe: initialProduct?.translations.te.seoTitle ?? "",
      seoDescriptionTe: initialProduct?.translations.te.seoDescription ?? "",
      isAiDraftTe: initialProduct?.translations.te.isAiDraft ?? false,
      isApprovedTe: initialProduct?.translations.te.isApproved ?? true,
    },
  });

  const [watchedCategoryId, watchedMaterialId, watchedTitleEn, watchedSlug] = useWatch({
    control,
    name: ["categoryId", "materialId", "titleEn", "slug"],
  });

  const [activeTab, setActiveTab] = useState<"en" | "te">("en");
  const [selectedCollections, setSelectedCollections] = useState<string[]>(
    initialProduct?.collectionIds ?? [],
  );
  const [mediaItems, setMediaItems] = useState<AttachedMediaRow[]>(
    initialProduct?.media ?? [],
  );
  const [attributeValues, setAttributeValues] = useState<
    Record<string, { value: string; boolVal: boolean; unit: string }>
  >(() => {
    const map: Record<string, { value: string; boolVal: boolean; unit: string }> = {};
    for (const attr of initialProduct?.attributes ?? []) {
      map[attr.attributeKey] = {
        value: attr.valueNumeric || attr.valueText || "",
        boolVal: Boolean(attr.valueBoolean),
        unit: attr.unit || "",
      };
    }
    return map;
  });

  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [videoPickerOpen, setVideoPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [localDirty, setLocalDirty] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(Boolean(initialProduct));
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const hasUnsavedChanges = isDirty || localDirty;

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === watchedCategoryId),
    [categories, watchedCategoryId],
  );
  const selectedMaterial = useMemo(
    () => materials.find((m) => m.id === watchedMaterialId),
    [materials, watchedMaterialId],
  );

  const imageRows = mediaItems.filter((m) => m.mediaRole === "image");
  const videoRow = mediaItems.find((m) => m.mediaRole === "video") ?? null;

  const handleAddImages = (picked: AdminMediaItem[]) => {
    const existingIds = new Set(mediaItems.map((m) => m.mediaId));
    const additions: AttachedMediaRow[] = [];
    for (const asset of picked) {
      if (existingIds.has(asset.id)) continue;
      if (imageRows.length + additions.length >= 5) break;
      additions.push({
        mediaId: asset.id,
        mediaRole: "image",
        isPrimary: imageRows.length === 0 && additions.length === 0,
        sortOrder: imageRows.length + additions.length + 1,
        altTextOverrideEn: asset.altTextEn ?? "",
        altTextOverrideTe: asset.altTextTe ?? "",
        secureUrl: asset.secureUrl,
        cloudinaryPublicId: asset.cloudinaryPublicId,
      });
    }
    setMediaItems((prev) => [...prev, ...additions]);
  };

  const handleSelectVideo = (picked: AdminMediaItem[]) => {
    const asset = picked[0];
    if (!asset) return;
    setMediaItems((prev) => [
      ...prev.filter((m) => m.mediaRole !== "video"),
      {
        mediaId: asset.id,
        mediaRole: "video",
        isPrimary: false,
        sortOrder: 99,
        altTextOverrideEn: asset.altTextEn ?? "",
        altTextOverrideTe: asset.altTextTe ?? "",
        secureUrl: asset.secureUrl,
        cloudinaryPublicId: asset.cloudinaryPublicId,
      },
    ]);
  };

  const moveImage = (mediaId: string, dir: -1 | 1) => {
    setMediaItems((prev) => {
      const imgs = prev.filter((m) => m.mediaRole === "image");
      const vids = prev.filter((m) => m.mediaRole === "video");
      const idx = imgs.findIndex((i) => i.mediaId === mediaId);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= imgs.length) return prev;
      const reordered = [...imgs];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(nextIdx, 0, moved);
      return [
        ...reordered.map((item, order) => ({ ...item, sortOrder: order + 1 })),
        ...vids,
      ];
    });
  };

  const setPrimaryImage = (mediaId: string) => {
    setMediaItems((prev) =>
      prev.map((m) =>
        m.mediaRole === "image"
          ? { ...m, isPrimary: m.mediaId === mediaId }
          : m,
      ),
    );
  };

  const removeMediaItem = (mediaId: string) => {
    setMediaItems((prev) => {
      const remaining = prev.filter((m) => m.mediaId !== mediaId);
      const remImgs = remaining.filter((m) => m.mediaRole === "image");
      if (remImgs.length > 0 && !remImgs.some((i) => i.isPrimary)) {
        const firstId = remImgs[0]!.mediaId;
        return remaining.map((m) =>
          m.mediaId === firstId ? { ...m, isPrimary: true } : m,
        );
      }
      return remaining;
    });
  };

  const buildPayload = (targetStatus: "draft" | "published") => {
    const vals = getValues();
    const boundDefs = selectedCategory?.attributeBindings ?? [];
    const attrs = boundDefs
      .map((def) => {
        const state = attributeValues[def.key];
        if (!state) return null;
        if (def.dataType === "boolean") {
          return {
            attributeKey: def.key,
            valueBoolean: state.boolVal,
            unit: def.unit ?? null,
          };
        }
        const trimmed = state.value.trim();
        if (!trimmed) return null;
        if (def.dataType === "number") {
          const parsedNum = Number(trimmed);
          if (!Number.isFinite(parsedNum) || parsedNum <= 0) return null;
          return {
            attributeKey: def.key,
            valueNumeric: parsedNum,
            unit: (state.unit || def.unit) ?? null,
          };
        }
        return {
          attributeKey: def.key,
          valueText: trimmed,
          unit: (state.unit || def.unit) ?? null,
        };
      })
      .filter((a): a is NonNullable<typeof a> => Boolean(a));

    const teTitle = vals.titleTe.trim();

    return {
      sku: vals.sku.trim(),
      slug: vals.slug.trim(),
      materialId: vals.materialId,
      categoryId: vals.categoryId,
      occasion: vals.occasion ? vals.occasion : null,
      purityCode: vals.purityCode.trim() || null,
      weightGrams: vals.weightGrams.trim() ? Number(vals.weightGrams) : null,
      availabilityStatus: vals.availabilityStatus,
      isFeatured: vals.isFeatured,
      isBestseller: vals.isBestseller,
      status: targetStatus,
      translations: {
        en: {
          title: vals.titleEn.trim(),
          description: vals.descriptionEn.trim() || null,
          seoTitle: vals.seoTitleEn.trim() || null,
          seoDescription: vals.seoDescriptionEn.trim() || null,
        },
        ...(teTitle
          ? {
              te: {
                title: teTitle,
                description: vals.descriptionTe.trim() || null,
                seoTitle: vals.seoTitleTe.trim() || null,
                seoDescription: vals.seoDescriptionTe.trim() || null,
                isAiDraft: vals.isAiDraftTe,
                isApproved: vals.isApprovedTe,
              },
            }
          : {}),
      },
      collectionIds: selectedCollections,
      media: mediaItems.map((m, idx) => ({
        mediaId: m.mediaId,
        mediaRole: m.mediaRole,
        isPrimary: m.isPrimary,
        sortOrder: m.mediaRole === "video" ? 99 : idx + 1,
        altTextOverrideEn: m.altTextOverrideEn.trim() || null,
        altTextOverrideTe: m.altTextOverrideTe.trim() || null,
      })),
      attributes: attrs,
    };
  };

  const handleSave = async (targetStatus: "draft" | "published") => {
    if (saving || isSubmitting) return;
    setFeedback(null);
    const currentVals = getValues();
    if (!isEditing && !currentVals.slug.trim() && currentVals.titleEn.trim()) {
      setValue("slug", slugifyText(currentVals.titleEn), { shouldDirty: true });
    }
    const payload = buildPayload(targetStatus);
    const check = adminCreateProductSchema.safeParse(payload);
    if (!check.success) {
      const firstIssue = check.error.issues[0];
      const pathStr = String(firstIssue?.path?.join(".") ?? "");
      if (
        pathStr.includes("sku") ||
        pathStr.includes("slug") ||
        pathStr.includes("seo")
      ) {
        setAdvancedOpen(true);
      }
      setFeedback({
        type: "error",
        message:
          firstIssue?.message ??
          "Please complete required jewellery details and attach 1–5 photos.",
      });
      return;
    }

    setSaving(true);
    setLocalDirty(false);
    try {
      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct!.id}`
        : "/api/admin/products";
      const res = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        product?: { id: string; slug: string };
        error?: { message?: string };
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.error?.message ?? "Unable to save product.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message:
          targetStatus === "published"
            ? "Product published and storefront caches revalidated."
            : "Product saved as Draft.",
      });
      if (!isEditing && json.product?.id) {
        router.push(`/admin/products/${json.product.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", message: "Network error while saving product." });
    } finally {
      setSaving(false);
    }
  };

  const handleArchiveToggle = async () => {
    if (!initialProduct) return;
    setSaving(true);
    setFeedback(null);
    const res = initialProduct.isArchived
      ? await restoreProductAction(initialProduct.id)
      : await archiveProductAction(initialProduct.id);
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error });
      return;
    }
    setFeedback({
      type: "success",
      message: initialProduct.isArchived
        ? "Product restored to Draft status."
        : "Product archived cleanly.",
    });
    router.refresh();
  };

  const handleGenerateTeluguDraft = async () => {
    const vals = getValues();
    if (vals.titleEn.trim().length < 2) {
      setFeedback({
        type: "error",
        message: "Enter the English Product Title before generating a Telugu draft.",
      });
      return;
    }

    setTranslating(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleEn: vals.titleEn.trim(),
          descriptionEn: vals.descriptionEn.trim() || null,
          seoTitleEn: vals.seoTitleEn.trim() || null,
          seoDescriptionEn: vals.seoDescriptionEn.trim() || null,
          context: "product",
        }),
      });
      const json = (await res.json()) as {
        draft?: {
          titleTe: string;
          descriptionTe: string | null;
          seoTitleTe: string | null;
          seoDescriptionTe: string | null;
        };
        error?: { message?: string };
      };
      if (!res.ok || !json.draft) {
        setFeedback({
          type: "error",
          message: json.error?.message ?? "Unable to generate Gemini Telugu draft.",
        });
        return;
      }

      setValue("titleTe", json.draft.titleTe, { shouldDirty: true });
      setValue("descriptionTe", json.draft.descriptionTe ?? "", { shouldDirty: true });
      setValue("seoTitleTe", json.draft.seoTitleTe ?? "", { shouldDirty: true });
      setValue("seoDescriptionTe", json.draft.seoDescriptionTe ?? "", { shouldDirty: true });
      setValue("isAiDraftTe", true, { shouldDirty: true });
      setValue("isApprovedTe", false, { shouldDirty: true });
      setActiveTab("te");
      setFeedback({
        type: "success",
        message:
          "Generated Telugu AI draft. Please review and manually check approval before public /te indexing.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while requesting Gemini translation draft.",
      });
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <AdminToastBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {selectedMaterial?.slug === "gold" ? (
        <AdminAlertBanner
          type="info"
          title="BIS Hallmark & 22K (916) Gold"
          message="Apply BIS Hallmark / 916 wording only to verified hallmarked Gold jewellery."
        />
      ) : (
        <AdminAlertBanner
          type="info"
          title="Material accuracy reminder"
          message="Do not add BIS Hallmark or 916 Gold claims to Silver, Platinum, Diamond, or Artificial items."
        />
      )}

      {/* Top Status & Quick Action Bar */}
      <div className="sticky top-[61px] z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E1D5] bg-white/95 px-5 py-3.5 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-2">
          {isEditing ? (
            <>
              {initialProduct!.isArchived ? (
                <AdminStatusBadge tone="archived">Archived</AdminStatusBadge>
              ) : (
                <AdminStatusBadge tone={initialProduct!.status}>
                  {initialProduct!.status === "published" ? "Live" : "Draft"}
                </AdminStatusBadge>
              )}
              <span className="text-xs text-[#6B6157]">Code: {initialProduct!.sku}</span>
            </>
          ) : (
            <AdminStatusBadge tone="draft">New item</AdminStatusBadge>
          )}
          {hasUnsavedChanges && (
            <AdminStatusBadge tone="pending">Unsaved changes</AdminStatusBadge>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isEditing && watchedSlug && (
            <Link
              href={`/en/preview/${watchedSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E8E1D5] bg-white px-3 text-xs font-medium text-[#141210] hover:border-[#C5A059]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </Link>
          )}
          <Button
            type="button"
            variant="outlineDark"
            size="sm"
            disabled={saving || isSubmitting}
            onClick={() => handleSave("draft")}
            className="rounded-xl border-[#E8E1D5] bg-white text-[#141210] hover:bg-[#FAF7F0]"
          >
            Save draft
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={saving || isSubmitting}
            onClick={() => handleSave("published")}
            className="rounded-xl bg-[#141210] text-[#FAF7F0] hover:bg-[#2A241E]"
          >
            {saving ? "Saving..." : isEditing ? "Save changes" : "Publish"}
          </Button>
          {isEditing && (
            <Button
              type="button"
              variant="outlineDark"
              size="sm"
              disabled={saving}
              onClick={handleArchiveToggle}
              className="rounded-xl border-[#E8E1D5] text-[#722F37] hover:bg-rose-50"
            >
              {initialProduct!.isArchived ? "Restore" : "Archive"}
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Bilingual Content */}
          <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("en")}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    activeTab === "en"
                      ? "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  English Content (Required)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("te")}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    activeTab === "te"
                      ? "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  Telugu Translation (తెలుగు)
                </button>
              </div>
              <button
                type="button"
                disabled={translating || saving}
                onClick={handleGenerateTeluguDraft}
                title="Generate an unapproved Telugu draft using Gemini (manual owner review required)"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 text-[11px] font-medium text-stone-800 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                <span>
                  {translating ? "Generating Draft..." : "Generate Telugu Draft (Gemini)"}
                </span>
              </button>
            </div>

            {activeTab === "en" ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="prod-title-en" className="block text-xs font-medium text-stone-700">
                    English Product Title *
                  </label>
                  <input
                    id="prod-title-en"
                    {...register("titleEn")}
                    className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="prod-desc-en" className="block text-xs font-medium text-stone-700">
                    English Description
                  </label>
                  <textarea
                    id="prod-desc-en"
                    rows={4}
                    {...register("descriptionEn")}
                    className="mt-1 w-full rounded-md border border-stone-300 p-3 text-xs leading-relaxed"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="prod-seo-title-en" className="block text-xs font-medium text-stone-700">
                      SEO Meta Title (EN)
                    </label>
                    <input
                      id="prod-seo-title-en"
                      {...register("seoTitleEn")}
                      className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-seo-desc-en" className="block text-xs font-medium text-stone-700">
                      SEO Meta Description (EN)
                    </label>
                    <input
                      id="prod-seo-desc-en"
                      {...register("seoDescriptionEn")}
                      className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label htmlFor="prod-title-te" className="block text-xs font-medium text-stone-700">
                    Telugu Title (తెలుగు శీర్షిక)
                  </label>
                  <input
                    id="prod-title-te"
                    {...register("titleTe")}
                    className="mt-1 h-10 w-full rounded-md border border-stone-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="prod-desc-te" className="block text-xs font-medium text-stone-700">
                    Telugu Description
                  </label>
                  <textarea
                    id="prod-desc-te"
                    rows={4}
                    {...register("descriptionTe")}
                    className="mt-1 w-full rounded-md border border-stone-300 p-3 text-xs leading-relaxed"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="prod-seo-title-te" className="block text-xs font-medium text-stone-700">
                      SEO Title (TE)
                    </label>
                    <input
                      id="prod-seo-title-te"
                      {...register("seoTitleTe")}
                      className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-seo-desc-te" className="block text-xs font-medium text-stone-700">
                      SEO Description (TE)
                    </label>
                    <input
                      id="prod-seo-desc-te"
                      {...register("seoDescriptionTe")}
                      className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800">
                  <input type="checkbox" {...register("isApprovedTe")} />
                  <span>Approve Telugu translation for public `/te` indexing</span>
                </label>
              </div>
            )}
          </section>

          {/* Media Gallery */}
          <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  Product Media ({imageRows.length}/5 Images, {videoRow ? "1/1" : "0/1"} Video)
                </h2>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  Minimum 1 image required; maximum 5 images and 1 optional showcase video.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outlineDark"
                  disabled={imageRows.length >= 5}
                  onClick={() => setImagePickerOpen(true)}
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Add Images</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outlineDark"
                  onClick={() => setVideoPickerOpen(true)}
                >
                  <Film className="h-3.5 w-3.5" />
                  <span>{videoRow ? "Replace Video" : "Attach Video"}</span>
                </Button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {imageRows.map((img, idx) => (
                <div
                  key={img.mediaId}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3"
                >
                  <MediaPreviewThumb
                    url={img.secureUrl}
                    alt={img.altTextOverrideEn || img.cloudinaryPublicId}
                    resourceType="image"
                    className="h-14 w-14 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-xs font-medium text-stone-900">
                        {img.cloudinaryPublicId}
                      </span>
                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-800">
                        <input
                          type="radio"
                          name="primary-image"
                          checked={img.isPrimary}
                          onChange={() => setPrimaryImage(img.mediaId)}
                        />
                        <span>Primary</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      value={img.altTextOverrideEn}
                      onChange={(e) =>
                        setMediaItems((prev) =>
                          prev.map((m) =>
                            m.mediaId === img.mediaId
                              ? { ...m, altTextOverrideEn: e.target.value }
                              : m,
                          ),
                        )
                      }
                      placeholder="Optional English alt text override"
                      className="h-8 w-full rounded border border-stone-300 bg-white px-2 text-[11px]"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(img.mediaId, -1)}
                      aria-label="Move image up"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === imageRows.length - 1}
                      onClick={() => moveImage(img.mediaId, 1)}
                      aria-label="Move image down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMediaItem(img.mediaId)}
                      aria-label="Remove image"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-stone-300 bg-white text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {videoRow && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3">
                  <div className="flex items-center gap-3">
                    <MediaPreviewThumb
                      url={videoRow.secureUrl}
                      alt={videoRow.cloudinaryPublicId}
                      resourceType="video"
                      className="h-12 w-16"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-stone-900">Optional Product Video</p>
                      <p className="text-[11px] text-stone-500">{videoRow.cloudinaryPublicId}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeMediaItem(videoRow.mediaId)}
                    aria-label="Remove optional video"
                    className="inline-flex h-8 w-8 items-center justify-center rounded border border-stone-300 bg-white text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Dynamic Category Attributes */}
          <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-stone-900">
              Dynamic Specifications ({selectedCategory?.nameEn ?? "Select Category"})
            </h2>
            <p className="mt-0.5 text-[11px] text-stone-500">
              Blank fields remain hidden on the public Product Details Page.
            </p>
            {!selectedCategory || selectedCategory.attributeBindings.length === 0 ? (
              <p className="mt-4 text-xs text-stone-500">
                No extra dynamic attributes are bound to this category yet. Bind attributes in
                Categories & Specs.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {selectedCategory.attributeBindings.map((attr) => {
                  const current = attributeValues[attr.key] ?? {
                    value: "",
                    boolVal: false,
                    unit: attr.unit ?? "",
                  };

                  if (attr.dataType === "boolean") {
                    return (
                      <label
                        key={attr.key}
                        className="flex items-center gap-2 rounded-lg border border-stone-200 p-3 text-xs font-medium text-stone-800"
                      >
                        <input
                          type="checkbox"
                          checked={current.boolVal}
                          onChange={(e) =>
                            setAttributeValues((prev) => ({
                              ...prev,
                              [attr.key]: { ...current, boolVal: e.target.checked },
                            }))
                          }
                        />
                        <span>{attr.labelEn}</span>
                      </label>
                    );
                  }

                  if (attr.dataType === "enum" && attr.allowedValues && attr.allowedValues.length > 0) {
                    return (
                      <div key={attr.key}>
                        <label className="block text-xs font-medium text-stone-700">
                          {attr.labelEn} {attr.isRequired ? "*" : ""}
                        </label>
                        <select
                          value={current.value}
                          onChange={(e) =>
                            setAttributeValues((prev) => ({
                              ...prev,
                              [attr.key]: { ...current, value: e.target.value },
                            }))
                          }
                          className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
                        >
                          <option value="">Not specified</option>
                          {attr.allowedValues.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  return (
                    <div key={attr.key}>
                      <label className="block text-xs font-medium text-stone-700">
                        {attr.labelEn}
                        {attr.unit ? ` (${attr.unit})` : ""}
                        {attr.isRequired ? " *" : ""}
                      </label>
                      <input
                        type={attr.dataType === "number" ? "number" : "text"}
                        step={attr.dataType === "number" ? "0.001" : undefined}
                        value={current.value}
                        onChange={(e) =>
                          setAttributeValues((prev) => ({
                            ...prev,
                            [attr.key]: { ...current, value: e.target.value },
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-md border border-stone-300 px-3 text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Classification, Specs & Collections */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-[#E8E1D5] bg-white p-5">
            <h2 className="font-display text-base font-semibold text-[#141210]">
              Jewellery details &amp; availability
            </h2>
            <details
              open={advancedOpen}
              onToggle={(e) => setAdvancedOpen((e.target as HTMLDetailsElement).open)}
              className="rounded-xl border border-[#E8E1D5] bg-[#FAF7F0]/60 p-3.5"
            >
              <summary className="cursor-pointer text-xs font-semibold text-[#141210]">
                Advanced product options (SKU &amp; website link)
              </summary>
              <div className="mt-3 space-y-3">
                <div>
                  <label htmlFor="prod-sku" className="block text-xs font-medium text-[#4A433D]">
                    SKU (Item code) *
                  </label>
                  <input
                    id="prod-sku"
                    {...register("sku")}
                    placeholder="e.g. SJW-GLD-101"
                    className="mt-1 h-9 w-full rounded-lg border border-[#E8E1D5] bg-white px-3 text-xs"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="prod-slug" className="block text-xs font-medium text-[#4A433D]">
                      Website link *
                    </label>
                    <button
                      type="button"
                      onClick={() => setValue("slug", slugifyText(watchedTitleEn), { shouldDirty: true })}
                      className="text-[11px] font-medium text-[#722F37] underline hover:text-[#141210]"
                    >
                      Generate from title
                    </button>
                  </div>
                  <input
                    id="prod-slug"
                    {...register("slug")}
                    placeholder="e.g. lakshmi-temple-gold-haram"
                    className="mt-1 h-9 w-full rounded-lg border border-[#E8E1D5] bg-white px-3 text-xs"
                  />
                </div>
              </div>
            </details>
            <div>
              <label htmlFor="prod-material" className="block text-xs font-medium text-stone-700">
                Material *
              </label>
              <select
                id="prod-material"
                {...register("materialId")}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
              >
                {materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prod-category" className="block text-xs font-medium text-stone-700">
                Category *
              </label>
              <select
                id="prod-category"
                {...register("categoryId")}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="prod-purity" className="block text-xs font-medium text-stone-700">
                  Purity Code
                </label>
                <input
                  id="prod-purity"
                  {...register("purityCode")}
                  placeholder="22K / 925 / 950"
                  className="mt-1 h-9 w-full rounded-md border border-stone-300 px-2.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor="prod-weight" className="block text-xs font-medium text-stone-700">
                  Weight (g)
                </label>
                <input
                  id="prod-weight"
                  type="number"
                  step="0.001"
                  {...register("weightGrams")}
                  className="mt-1 h-9 w-full rounded-md border border-stone-300 px-2.5 text-xs"
                />
              </div>
            </div>
            <div>
              <label htmlFor="prod-occasion" className="block text-xs font-medium text-stone-700">
                Occasion
              </label>
              <select
                id="prod-occasion"
                {...register("occasion")}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
              >
                <option value="">None specified</option>
                <option value="bridal">Bridal</option>
                <option value="festive">Festive</option>
                <option value="daily_wear">Daily Wear</option>
                <option value="traditional">Traditional</option>
                <option value="modern">Modern</option>
                <option value="gifting">Gifting</option>
              </select>
            </div>
            <div>
              <label htmlFor="prod-availability" className="block text-xs font-medium text-stone-700">
                Availability
              </label>
              <select
                id="prod-availability"
                {...register("availabilityStatus")}
                className="mt-1 h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 text-xs"
              >
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
                <option value="out_of_stock">Out of Stock (Enquiry Visible)</option>
              </select>
            </div>
            <div className="space-y-2 border-t border-stone-200 pt-3">
              <label className="flex items-center gap-2 text-xs text-stone-800">
                <input type="checkbox" {...register("isFeatured")} />
                <span>Featured Product</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-stone-800">
                <input type="checkbox" {...register("isBestseller")} />
                <span>Bestseller Highlight</span>
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-stone-900">Collections</h2>
            <div className="mt-3 space-y-2">
              {collections.map((col) => (
                <label key={col.id} className="flex items-center gap-2 text-xs text-stone-800">
                  <input
                    type="checkbox"
                    checked={selectedCollections.includes(col.id)}
                    onChange={(e) =>
                      setSelectedCollections((prev) =>
                        e.target.checked
                          ? [...prev, col.id]
                          : prev.filter((id) => id !== col.id),
                      )
                    }
                  />
                  <span>{col.nameEn}</span>
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>

      <MediaPickerModal
        open={imagePickerOpen}
        title="Select Product Images (Up to 5 total)"
        mediaLibrary={mediaLibrary}
        filterType="image"
        multiple
        disallowAiGenerated
        selectedIds={imageRows.map((i) => i.mediaId)}
        onClose={() => setImagePickerOpen(false)}
        onSelect={handleAddImages}
      />

      <MediaPickerModal
        open={videoPickerOpen}
        title="Select Optional Product Video (Max 1)"
        mediaLibrary={mediaLibrary}
        filterType="video"
        disallowAiGenerated
        selectedIds={videoRow ? [videoRow.mediaId] : []}
        onClose={() => setVideoPickerOpen(false)}
        onSelect={handleSelectVideo}
      />
    </div>
  );
}
