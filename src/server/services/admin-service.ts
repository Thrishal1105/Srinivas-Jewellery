import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { CACHE_TAGS, safeRevalidatePaths, safeRevalidateTags } from "@/server/cache";
import type { z } from "zod";
import type {
  adminCreateProductSchema,
  adminHomepagePatchSchema,
  adminMetalRateCreateSchema,
  adminSettingsPatchSchema,
  adminUpdateProductSchema,
} from "@/lib/validation/admin";

async function writeAuditLog(params: {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}) {
  const admin = createSupabaseAdminClient();
  await admin.from("audit_logs").insert({
    actor_id: params.actorId,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    metadata_json: params.metadata ?? {},
  });
}

export async function createAdminProductService(
  actorId: string,
  input: z.infer<typeof adminCreateProductSchema>,
) {
  const admin = createSupabaseAdminClient();
  const publishedAt =
    input.status === "published" ? new Date().toISOString() : null;

  const { data: product, error: prodErr } = await admin
    .from("products")
    .insert({
      sku: input.sku,
      slug: input.slug,
      material_id: input.materialId,
      category_id: input.categoryId,
      occasion: input.occasion ?? null,
      purity_code: input.purityCode ?? null,
      weight_grams: input.weightGrams ?? null,
      availability_status: input.availabilityStatus,
      is_featured: input.isFeatured,
      is_bestseller: input.isBestseller,
      status: input.status,
      is_archived: false,
      published_at: publishedAt,
    })
    .select("id, sku, slug, status")
    .single();

  if (prodErr || !product) {
    throw prodErr ?? new Error("Failed to create product.");
  }

  const translationRows = [
    {
      product_id: product.id,
      locale: "en",
      title: input.translations.en.title,
      description: input.translations.en.description ?? null,
      seo_title: input.translations.en.seoTitle ?? null,
      seo_description: input.translations.en.seoDescription ?? null,
      is_ai_draft: false,
      is_approved: true,
    },
    ...(input.translations.te
      ? [
          {
            product_id: product.id,
            locale: "te",
            title: input.translations.te.title,
            description: input.translations.te.description ?? null,
            seo_title: input.translations.te.seoTitle ?? null,
            seo_description: input.translations.te.seoDescription ?? null,
            is_ai_draft: false,
            is_approved: input.translations.te.isApproved,
          },
        ]
      : []),
  ];

  const { error: trErr } = await admin
    .from("product_translations")
    .insert(translationRows);
  if (trErr) throw trErr;

  if (input.media.length > 0) {
    const mediaRows = input.media.map((m) => ({
      product_id: product.id,
      media_id: m.mediaId,
      media_role: m.mediaRole,
      is_primary: m.isPrimary,
      sort_order: m.sortOrder,
      alt_text_override_en: m.altTextOverrideEn ?? null,
      alt_text_override_te: m.altTextOverrideTe ?? null,
    }));
    const { error: mediaErr } = await admin.from("product_media").insert(mediaRows);
    if (mediaErr) throw mediaErr;
  }

  if (input.collectionIds.length > 0) {
    const colRows = input.collectionIds.map((cid, idx) => ({
      product_id: product.id,
      collection_id: cid,
      sort_order: idx + 1,
    }));
    const { error: colErr } = await admin
      .from("product_collections")
      .insert(colRows);
    if (colErr) throw colErr;
  }

  if (input.attributes.length > 0) {
    const { data: defs } = await admin
      .from("attribute_definitions")
      .select("id, key");
    const defMap = new Map<string, string>(
      (defs ?? []).map((d) => [String(d.key), String(d.id)]),
    );
    const attrRows = input.attributes
      .map((a) => {
        const attrId = defMap.get(a.attributeKey);
        if (!attrId) return null;
        return {
          product_id: product.id,
          attribute_id: attrId,
          value_text: a.valueText ?? null,
          value_numeric: a.valueNumeric ?? null,
          value_boolean: a.valueBoolean ?? null,
          unit: a.unit ?? null,
        };
      })
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
    if (attrRows.length > 0) {
      const { error: attrErr } = await admin
        .from("product_attributes")
        .insert(attrRows);
      if (attrErr) throw attrErr;
    }
  }

  await writeAuditLog({
    actorId,
    action: "product.create",
    entityType: "product",
    entityId: product.id,
    metadata: { sku: product.sku, slug: product.slug, status: product.status },
  });

  if (product.status === "published") {
    safeRevalidateTags([CACHE_TAGS.catalogue, CACHE_TAGS.product(product.slug)]);
    safeRevalidatePaths(["/en", "/te", "/en/jewellery", "/te/jewellery"]);
  }

  return product;
}

export async function updateAdminProductService(
  actorId: string,
  productId: string,
  input: z.infer<typeof adminUpdateProductSchema>,
) {
  const admin = createSupabaseAdminClient();
  const { data: existing, error: fetchErr } = await admin
    .from("products")
    .select("id, slug, status, published_at")
    .eq("id", productId)
    .maybeSingle();

  if (fetchErr) throw fetchErr;
  if (!existing) return null;

  const updatePayload: Record<string, unknown> = {};
  if (input.sku !== undefined) updatePayload.sku = input.sku;
  if (input.slug !== undefined) updatePayload.slug = input.slug;
  if (input.materialId !== undefined) updatePayload.material_id = input.materialId;
  if (input.categoryId !== undefined) updatePayload.category_id = input.categoryId;
  if (input.occasion !== undefined) updatePayload.occasion = input.occasion;
  if (input.purityCode !== undefined) updatePayload.purity_code = input.purityCode;
  if (input.weightGrams !== undefined) updatePayload.weight_grams = input.weightGrams;
  if (input.availabilityStatus !== undefined)
    updatePayload.availability_status = input.availabilityStatus;
  if (input.isFeatured !== undefined) updatePayload.is_featured = input.isFeatured;
  if (input.isBestseller !== undefined) updatePayload.is_bestseller = input.isBestseller;
  if (input.isArchived !== undefined) updatePayload.is_archived = input.isArchived;
  if (input.status !== undefined) {
    updatePayload.status = input.status;
    if (input.status === "published" && !existing.published_at) {
      updatePayload.published_at = new Date().toISOString();
    }
  }

  if (Object.keys(updatePayload).length > 0) {
    const { error: updErr } = await admin
      .from("products")
      .update(updatePayload)
      .eq("id", productId);
    if (updErr) throw updErr;
  }

  // Record 301/308 slug redirect if published slug changed
  if (
    input.slug &&
    input.slug !== existing.slug &&
    (existing.status === "published" || input.status === "published")
  ) {
    await admin.from("slug_redirects").upsert(
      {
        entity_type: "product",
        old_slug: existing.slug,
        new_slug: input.slug,
      },
      { onConflict: "entity_type,old_slug" },
    );
  }

  if (input.translations?.en) {
    await admin.from("product_translations").upsert(
      {
        product_id: productId,
        locale: "en",
        title: input.translations.en.title,
        description: input.translations.en.description ?? null,
        seo_title: input.translations.en.seoTitle ?? null,
        seo_description: input.translations.en.seoDescription ?? null,
        is_approved: true,
      },
      { onConflict: "product_id,locale" },
    );
  }

  if (input.translations?.te) {
    await admin.from("product_translations").upsert(
      {
        product_id: productId,
        locale: "te",
        title: input.translations.te.title,
        description: input.translations.te.description ?? null,
        seo_title: input.translations.te.seoTitle ?? null,
        seo_description: input.translations.te.seoDescription ?? null,
        is_approved: input.translations.te.isApproved ?? true,
      },
      { onConflict: "product_id,locale" },
    );
  }

  const finalSlug = input.slug ?? existing.slug;
  await writeAuditLog({
    actorId,
    action: "product.update",
    entityType: "product",
    entityId: productId,
    metadata: { oldSlug: existing.slug, newSlug: finalSlug },
  });

  safeRevalidateTags([
    CACHE_TAGS.catalogue,
    CACHE_TAGS.product(existing.slug),
    CACHE_TAGS.product(finalSlug),
  ]);

  return { id: productId, slug: finalSlug };
}

export async function archiveAdminProductService(
  actorId: string,
  productId: string,
) {
  const admin = createSupabaseAdminClient();
  const { data: existing, error } = await admin
    .from("products")
    .update({ is_archived: true, status: "draft" })
    .eq("id", productId)
    .select("id, slug")
    .maybeSingle();

  if (error) throw error;
  if (!existing) return null;

  await writeAuditLog({
    actorId,
    action: "product.archive",
    entityType: "product",
    entityId: productId,
    metadata: { slug: existing.slug },
  });

  safeRevalidateTags([CACHE_TAGS.catalogue, CACHE_TAGS.product(existing.slug)]);
  return existing;
}

export async function updateAdminHomepageSectionsService(
  actorId: string,
  input: z.infer<typeof adminHomepagePatchSchema>,
) {
  const admin = createSupabaseAdminClient();

  for (const s of input.sections) {
    const { error } = await admin
      .from("homepage_sections")
      .update({
        display_order: s.displayOrder,
        is_enabled: s.isEnabled,
        ...(s.titleEn !== undefined ? { title_en: s.titleEn } : {}),
        ...(s.titleTe !== undefined ? { title_te: s.titleTe } : {}),
        ...(s.subtitleEn !== undefined ? { subtitle_en: s.subtitleEn } : {}),
        ...(s.subtitleTe !== undefined ? { subtitle_te: s.subtitleTe } : {}),
      })
      .eq("section_key", s.sectionKey);
    if (error) throw error;
  }

  await writeAuditLog({
    actorId,
    action: "homepage.update",
    entityType: "homepage_sections",
    metadata: { updatedKeys: input.sections.map((s) => s.sectionKey) },
  });

  safeRevalidateTags([CACHE_TAGS.homepage]);
  safeRevalidatePaths(["/en", "/te"]);
}

export async function createAdminMetalRateService(
  actorId: string,
  input: z.infer<typeof adminMetalRateCreateSchema>,
) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("metal_rates")
    .insert({
      metal_type: input.metalType,
      rate_inr: input.rateInr,
      unit: input.unit,
      updated_by: actorId,
      notes: input.notes ?? null,
    })
    .select("id, metal_type, rate_inr, unit, recorded_at")
    .single();

  if (error) throw error;

  await writeAuditLog({
    actorId,
    action: "metal_rates.create",
    entityType: "metal_rates",
    entityId: data.id,
    metadata: { metalType: input.metalType, rateInr: input.rateInr },
  });

  safeRevalidateTags([CACHE_TAGS.metalRates]);
  safeRevalidatePaths(["/en", "/te"]);
  return data;
}

export async function updateAdminSiteSettingsService(
  actorId: string,
  input: z.infer<typeof adminSettingsPatchSchema>,
) {
  const admin = createSupabaseAdminClient();
  const payload: Record<string, unknown> = {};
  if (input.businessNameEn !== undefined) payload.business_name_en = input.businessNameEn;
  if (input.businessNameTe !== undefined) payload.business_name_te = input.businessNameTe;
  if (input.whatsappNumber !== undefined) payload.whatsapp_number = input.whatsappNumber;
  if (input.phoneDisplay !== undefined) payload.phone_display = input.phoneDisplay;
  if (input.email !== undefined) payload.email = input.email;
  if (input.addressEn !== undefined) payload.address_en = input.addressEn;
  if (input.addressTe !== undefined) payload.address_te = input.addressTe;
  if (input.businessHoursEn !== undefined) payload.business_hours_en = input.businessHoursEn;
  if (input.businessHoursTe !== undefined) payload.business_hours_te = input.businessHoursTe;
  if (input.googleMapsEmbedUrl !== undefined) payload.google_maps_embed_url = input.googleMapsEmbedUrl;
  if (input.googleMapsLink !== undefined) payload.google_maps_link = input.googleMapsLink;
  if (input.googleBusinessProfileUrl !== undefined)
    payload.google_business_profile_url = input.googleBusinessProfileUrl;
  if (input.floatingWhatsappEnabled !== undefined)
    payload.floating_whatsapp_enabled = input.floatingWhatsappEnabled;
  if (input.metalRateBarEnabled !== undefined)
    payload.metal_rate_bar_enabled = input.metalRateBarEnabled;

  const { data, error } = await admin
    .from("site_settings")
    .update(payload)
    .eq("id", 1)
    .select("id, business_name_en, updated_at")
    .single();

  if (error) throw error;

  await writeAuditLog({
    actorId,
    action: "site_settings.update",
    entityType: "site_settings",
    entityId: "1",
  });

  safeRevalidateTags([CACHE_TAGS.siteSettings]);
  safeRevalidatePaths(["/en", "/te"]);
  return data;
}
