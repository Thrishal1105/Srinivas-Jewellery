import "server-only";
import { destroyCloudinaryAsset } from "@/lib/cloudinary/config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { CACHE_TAGS, safeRevalidatePaths, safeRevalidateTags } from "@/server/cache";
import { writeAuditLog } from "@/server/services/admin-service";
import type { z } from "zod";
import type {
  adminAttributeDefCreateSchema,
  adminCategorySaveSchema,
  adminCollectionSaveSchema,
  adminMaterialSaveSchema,
  adminMediaCreateSchema,
  adminMediaUpdateSchema,
  adminNavigationSaveSchema,
  adminPageSaveSchema,
  adminQuickTranslationSchema,
  adminRedirectCreateSchema,
  adminReviewSaveSchema,
} from "@/lib/validation/admin";

export async function saveAdminMaterialService(
  actorId: string,
  input: z.infer<typeof adminMaterialSaveSchema>,
) {
  const admin = createSupabaseAdminClient();
  const payload = {
    slug: input.slug,
    name_en: input.nameEn,
    name_te: input.nameTe ?? null,
    description_en: input.descriptionEn ?? null,
    description_te: input.descriptionTe ?? null,
    cover_media_id: input.coverMediaId ?? null,
    display_order: input.displayOrder,
    is_active: input.isActive,
  };

  const { data, error } = input.id
    ? await admin.from("materials").update(payload).eq("id", input.id).select("id, slug").single()
    : await admin.from("materials").insert(payload).select("id, slug").single();

  if (error || !data) throw error ?? new Error("Unable to save material.");

  await writeAuditLog({
    actorId,
    action: input.id ? "material.update" : "material.create",
    entityType: "materials",
    entityId: data.id,
    metadata: { slug: data.slug },
  });
  safeRevalidateTags([CACHE_TAGS.materials, CACHE_TAGS.catalogue]);
  safeRevalidatePaths(["/en", "/te", `/en/jewellery/${data.slug}`, `/te/jewellery/${data.slug}`]);
  return data;
}

export async function createAdminAttributeDefService(
  actorId: string,
  input: z.infer<typeof adminAttributeDefCreateSchema>,
) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("attribute_definitions")
    .insert({
      key: input.key,
      label_en: input.labelEn,
      label_te: input.labelTe ?? null,
      data_type: input.dataType,
      unit: input.unit ?? null,
      allowed_values: input.allowedValues ?? null,
      is_filterable: input.isFilterable,
      display_order: input.displayOrder,
    })
    .select("id, key")
    .single();

  if (error || !data) throw error ?? new Error("Unable to create attribute definition.");
  await writeAuditLog({
    actorId,
    action: "attribute_definition.create",
    entityType: "attribute_definitions",
    entityId: data.id,
    metadata: { key: data.key },
  });
  return data;
}

export async function saveAdminCategoryService(
  actorId: string,
  input: z.infer<typeof adminCategorySaveSchema>,
) {
  const admin = createSupabaseAdminClient();
  const payload = {
    slug: input.slug,
    name_en: input.nameEn,
    name_te: input.nameTe ?? null,
    description_en: input.descriptionEn ?? null,
    description_te: input.descriptionTe ?? null,
    image_media_id: input.imageMediaId ?? null,
    seo_title_en: input.seoTitleEn ?? null,
    seo_title_te: input.seoTitleTe ?? null,
    seo_desc_en: input.seoDescEn ?? null,
    seo_desc_te: input.seoDescTe ?? null,
    display_order: input.displayOrder,
    is_active: input.isActive,
  };

  const { data, error } = input.id
    ? await admin.from("categories").update(payload).eq("id", input.id).select("id, slug").single()
    : await admin.from("categories").insert(payload).select("id, slug").single();

  if (error || !data) throw error ?? new Error("Unable to save category.");

  if (input.attributeBindings !== undefined) {
    const { error: delErr } = await admin
      .from("category_attributes")
      .delete()
      .eq("category_id", data.id);
    if (delErr) throw delErr;
    if (input.attributeBindings.length > 0) {
      const { error: insErr } = await admin.from("category_attributes").insert(
        input.attributeBindings.map((b) => ({
          category_id: data.id,
          attribute_id: b.attributeId,
          is_required: b.isRequired,
          display_order: b.displayOrder,
        })),
      );
      if (insErr) throw insErr;
    }
  }

  await writeAuditLog({
    actorId,
    action: input.id ? "category.update" : "category.create",
    entityType: "categories",
    entityId: data.id,
    metadata: { slug: data.slug },
  });
  safeRevalidateTags([CACHE_TAGS.categories, CACHE_TAGS.navigation, CACHE_TAGS.catalogue]);
  safeRevalidatePaths(["/en", "/te", `/en/category/${data.slug}`, `/te/category/${data.slug}`]);
  return data;
}

export async function saveAdminCollectionService(
  actorId: string,
  input: z.infer<typeof adminCollectionSaveSchema>,
) {
  const admin = createSupabaseAdminClient();
  const payload = {
    slug: input.slug,
    name_en: input.nameEn,
    name_te: input.nameTe ?? null,
    description_en: input.descriptionEn ?? null,
    description_te: input.descriptionTe ?? null,
    banner_media_id: input.bannerMediaId ?? null,
    promo_video_media_id: input.promoVideoMediaId ?? null,
    is_featured: input.isFeatured,
    display_order: input.displayOrder,
    status: input.status,
  };

  const { data, error } = input.id
    ? await admin.from("collections").update(payload).eq("id", input.id).select("id, slug").single()
    : await admin.from("collections").insert(payload).select("id, slug").single();

  if (error || !data) throw error ?? new Error("Unable to save collection.");

  await writeAuditLog({
    actorId,
    action: input.id ? "collection.update" : "collection.create",
    entityType: "collections",
    entityId: data.id,
    metadata: { slug: data.slug, status: input.status },
  });
  safeRevalidateTags([CACHE_TAGS.collections, CACHE_TAGS.homepage, CACHE_TAGS.catalogue]);
  safeRevalidatePaths(["/en", "/te", "/en/collections", "/te/collections"]);
  return data;
}

export async function createAdminMediaService(
  actorId: string,
  input: z.infer<typeof adminMediaCreateSchema>,
) {
  const configuredCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  if (
    configuredCloud &&
    input.secureUrl.startsWith("https://res.cloudinary.com/") &&
    !input.secureUrl.startsWith(`https://res.cloudinary.com/${configuredCloud}/`)
  ) {
    throw new Error(
      `CLOUDINARY_OWNERSHIP_MISMATCH: Media URL must belong to configured cloud "${configuredCloud}".`,
    );
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("media_library")
    .insert({
      cloudinary_public_id: input.cloudinaryPublicId,
      secure_url: input.secureUrl,
      resource_type: input.resourceType,
      file_format: input.fileFormat,
      width: input.width,
      height: input.height,
      file_size_bytes: input.fileSizeBytes,
      alt_text_en: input.altTextEn ?? null,
      alt_text_te: input.altTextTe ?? null,
      source_reference: input.sourceReference ?? null,
      usage_permission: input.usagePermission,
      is_ai_generated: input.isAiGenerated,
    })
    .select("id, cloudinary_public_id")
    .single();

  if (error || !data) throw error ?? new Error("Unable to register media asset.");
  await writeAuditLog({
    actorId,
    action: "media.register",
    entityType: "media_library",
    entityId: data.id,
    metadata: { publicId: data.cloudinary_public_id, resourceType: input.resourceType },
  });
  return data;
}

export async function updateAdminMediaService(
  actorId: string,
  input: z.infer<typeof adminMediaUpdateSchema>,
) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("media_library")
    .update({
      alt_text_en: input.altTextEn ?? null,
      alt_text_te: input.altTextTe ?? null,
      source_reference: input.sourceReference ?? null,
      ...(input.usagePermission ? { usage_permission: input.usagePermission } : {}),
      ...(input.isAiGenerated !== undefined ? { is_ai_generated: input.isAiGenerated } : {}),
    })
    .eq("id", input.id)
    .select("id")
    .single();

  if (error || !data) throw error ?? new Error("Unable to update media metadata.");
  await writeAuditLog({
    actorId,
    action: "media.update",
    entityType: "media_library",
    entityId: data.id,
  });
  safeRevalidateTags([CACHE_TAGS.catalogue, CACHE_TAGS.categories, CACHE_TAGS.collections]);
  return data;
}

export async function safeDeleteAdminMediaService(actorId: string, mediaId: string) {
  const admin = createSupabaseAdminClient();
  const [prodRefs, matRefs, catRefs, colRefs, secRefs, navRefs, settingsRefs] =
    await Promise.all([
      admin.from("product_media").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
      admin.from("materials").select("id", { count: "exact", head: true }).eq("cover_media_id", mediaId),
      admin.from("categories").select("id", { count: "exact", head: true }).eq("image_media_id", mediaId),
      admin
        .from("collections")
        .select("id", { count: "exact", head: true })
        .or(`banner_media_id.eq.${mediaId},promo_video_media_id.eq.${mediaId}`),
      admin.from("homepage_sections").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
      admin.from("navigation_items").select("id", { count: "exact", head: true }).eq("image_media_id", mediaId),
      admin.from("site_settings").select("id", { count: "exact", head: true }).eq("logo_media_id", mediaId),
    ]);

  const refSummary: string[] = [];
  if ((prodRefs.count ?? 0) > 0) refSummary.push(`${prodRefs.count} product(s)`);
  if ((matRefs.count ?? 0) > 0) refSummary.push(`${matRefs.count} material(s)`);
  if ((catRefs.count ?? 0) > 0) refSummary.push(`${catRefs.count} category thumbnail(s)`);
  if ((colRefs.count ?? 0) > 0) refSummary.push(`${colRefs.count} collection(s)`);
  if ((secRefs.count ?? 0) > 0) refSummary.push(`${secRefs.count} homepage section(s)`);
  if ((navRefs.count ?? 0) > 0) refSummary.push(`${navRefs.count} navigation item(s)`);
  if ((settingsRefs.count ?? 0) > 0) refSummary.push("site logo");

  if (refSummary.length > 0) {
    return {
      deleted: false as const,
      reason: `Cannot delete media asset while referenced by ${refSummary.join(", ")}. Detach references first.`,
    };
  }

  const { data: deleted, error } = await admin
    .from("media_library")
    .delete()
    .eq("id", mediaId)
    .select("id, cloudinary_public_id, resource_type")
    .maybeSingle();

  if (error) throw error;
  if (!deleted) {
    return { deleted: false as const, reason: "Media asset not found." };
  }

  let cloudinaryStatus = "skipped";
  try {
    const cldRes = await destroyCloudinaryAsset(
      String(deleted.cloudinary_public_id),
      deleted.resource_type as "image" | "video",
    );
    cloudinaryStatus = cldRes.skipped ? "skipped" : String(cldRes.result ?? "ok");
  } catch {
    cloudinaryStatus = "remote_destroy_pending";
  }

  await writeAuditLog({
    actorId,
    action: "media.delete",
    entityType: "media_library",
    entityId: mediaId,
    metadata: { publicId: deleted.cloudinary_public_id, cloudinaryStatus },
  });
  return { deleted: true as const, publicId: deleted.cloudinary_public_id, cloudinaryStatus };
}

export async function saveAdminPageService(
  actorId: string,
  input: z.infer<typeof adminPageSaveSchema>,
) {
  const admin = createSupabaseAdminClient();
  const { data: page, error: pgErr } = await admin
    .from("pages")
    .update({ status: input.status })
    .eq("id", input.pageId)
    .select("id, slug")
    .single();
  if (pgErr || !page) throw pgErr ?? new Error("Page not found.");

  const { error: trErr } = await admin.from("page_translations").upsert(
    {
      page_id: input.pageId,
      locale: input.locale,
      title: input.title,
      content_json: input.contentJson,
      seo_title: input.seoTitle ?? null,
      seo_description: input.seoDescription ?? null,
      is_approved: input.isApproved,
    },
    { onConflict: "page_id,locale" },
  );
  if (trErr) throw trErr;

  await writeAuditLog({
    actorId,
    action: "page.update",
    entityType: "pages",
    entityId: page.id,
    metadata: { slug: page.slug, locale: input.locale },
  });
  safeRevalidateTags([CACHE_TAGS.pages]);
  safeRevalidatePaths([`/en/${page.slug}`, `/te/${page.slug}`]);
  return page;
}

export async function saveAdminNavigationService(
  actorId: string,
  input: z.infer<typeof adminNavigationSaveSchema>,
) {
  const admin = createSupabaseAdminClient();
  const payload = {
    location: input.location,
    parent_id: input.parentId ?? null,
    label_en: input.labelEn,
    label_te: input.labelTe ?? null,
    href: input.href,
    category_id: input.categoryId ?? null,
    image_media_id: input.imageMediaId ?? null,
    display_order: input.displayOrder,
    is_enabled: input.isEnabled,
  };

  const { data, error } = input.id
    ? await admin.from("navigation_items").update(payload).eq("id", input.id).select("id").single()
    : await admin.from("navigation_items").insert(payload).select("id").single();

  if (error || !data) throw error ?? new Error("Unable to save navigation item.");
  await writeAuditLog({
    actorId,
    action: input.id ? "navigation.update" : "navigation.create",
    entityType: "navigation_items",
    entityId: data.id,
    metadata: { location: input.location, labelEn: input.labelEn },
  });
  safeRevalidateTags([CACHE_TAGS.navigation]);
  safeRevalidatePaths(["/en", "/te"]);
  return data;
}

export async function deleteAdminNavigationService(actorId: string, id: string) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("navigation_items").delete().eq("id", id);
  if (error) throw error;
  await writeAuditLog({
    actorId,
    action: "navigation.delete",
    entityType: "navigation_items",
    entityId: id,
  });
  safeRevalidateTags([CACHE_TAGS.navigation]);
  safeRevalidatePaths(["/en", "/te"]);
}

export async function saveAdminQuickTranslationService(
  actorId: string,
  input: z.infer<typeof adminQuickTranslationSchema>,
) {
  const admin = createSupabaseAdminClient();
  const { entityType, entityId } = input;

  if (entityType === "product") {
    const { data: prodRow } = await admin
      .from("products")
      .select("slug")
      .eq("id", entityId)
      .maybeSingle();
    const { error } = await admin.from("product_translations").upsert(
      {
        product_id: entityId,
        locale: "te",
        title: input.titleTe,
        description: input.descriptionTe ?? null,
        seo_title: input.seoTitleTe ?? null,
        seo_description: input.seoDescriptionTe ?? null,
        is_ai_draft: Boolean(input.isAiDraft),
        is_approved: input.isApproved,
      },
      { onConflict: "product_id,locale" },
    );
    if (error) throw error;
    safeRevalidateTags([
      CACHE_TAGS.catalogue,
      ...(prodRow?.slug ? [CACHE_TAGS.product(String(prodRow.slug))] : []),
    ]);
    safeRevalidatePaths(["/sitemap.xml"]);
  } else if (entityType === "material") {
    const { error } = await admin
      .from("materials")
      .update({ name_te: input.titleTe, description_te: input.descriptionTe ?? null })
      .eq("id", entityId);
    if (error) throw error;
    safeRevalidateTags([CACHE_TAGS.materials, CACHE_TAGS.catalogue]);
  } else if (entityType === "category") {
    const { error } = await admin
      .from("categories")
      .update({
        name_te: input.titleTe,
        description_te: input.descriptionTe ?? null,
        seo_title_te: input.seoTitleTe ?? null,
        seo_desc_te: input.seoDescriptionTe ?? null,
      })
      .eq("id", entityId);
    if (error) throw error;
    safeRevalidateTags([CACHE_TAGS.categories, CACHE_TAGS.navigation]);
  } else if (entityType === "collection") {
    const { error } = await admin
      .from("collections")
      .update({ name_te: input.titleTe, description_te: input.descriptionTe ?? null })
      .eq("id", entityId);
    if (error) throw error;
    safeRevalidateTags([CACHE_TAGS.collections]);
  } else if (entityType === "homepage_section") {
    const { error } = await admin
      .from("homepage_sections")
      .update({ title_te: input.titleTe, subtitle_te: input.descriptionTe ?? null })
      .eq("id", entityId);
    if (error) throw error;
    safeRevalidateTags([CACHE_TAGS.homepage]);
  } else if (entityType === "page") {
    const { error } = await admin
      .from("page_translations")
      .update({
        title: input.titleTe,
        seo_title: input.seoTitleTe ?? null,
        seo_description: input.seoDescriptionTe ?? null,
        is_approved: input.isApproved,
      })
      .eq("page_id", entityId)
      .eq("locale", "te");
    if (error) throw error;
    safeRevalidateTags([CACHE_TAGS.pages]);
  }

  await writeAuditLog({
    actorId,
    action: "translation.save",
    entityType,
    entityId,
    metadata: { isApproved: input.isApproved },
  });
  safeRevalidatePaths(["/en", "/te"]);
}

export async function saveAdminReviewService(
  actorId: string,
  input: z.infer<typeof adminReviewSaveSchema>,
) {
  const admin = createSupabaseAdminClient();
  const payload = {
    customer_name: input.customerName,
    rating: input.rating,
    review_text_en: input.reviewTextEn,
    review_text_te: input.reviewTextTe ?? null,
    source: input.source,
    permission_verified: input.permissionVerified,
    is_approved: input.permissionVerified ? input.isApproved : false,
    reviewed_at: input.reviewedAt ?? null,
    display_order: input.displayOrder,
  };

  const { data, error } = input.id
    ? await admin.from("reviews").update(payload).eq("id", input.id).select("id").single()
    : await admin.from("reviews").insert(payload).select("id").single();

  if (error || !data) throw error ?? new Error("Unable to save customer review.");
  await writeAuditLog({
    actorId,
    action: input.id ? "review.update" : "review.create",
    entityType: "reviews",
    entityId: data.id,
    metadata: { isApproved: payload.is_approved, permissionVerified: input.permissionVerified },
  });
  safeRevalidateTags([CACHE_TAGS.reviews, CACHE_TAGS.homepage]);
  safeRevalidatePaths(["/en", "/te"]);
  return data;
}

export async function createAdminRedirectService(
  actorId: string,
  input: z.infer<typeof adminRedirectCreateSchema>,
) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("slug_redirects")
    .upsert(
      {
        entity_type: input.entityType,
        old_slug: input.oldSlug,
        new_slug: input.newSlug,
      },
      { onConflict: "entity_type,old_slug" },
    )
    .select("id")
    .single();
  if (error || !data) throw error ?? new Error("Unable to save slug redirect.");

  await writeAuditLog({
    actorId,
    action: "slug_redirect.upsert",
    entityType: "slug_redirects",
    entityId: data.id,
    metadata: input,
  });
  return data;
}

export async function deleteAdminRedirectService(actorId: string, id: string) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("slug_redirects").delete().eq("id", id);
  if (error) throw error;
  await writeAuditLog({
    actorId,
    action: "slug_redirect.delete",
    entityType: "slug_redirects",
    entityId: id,
  });
}

