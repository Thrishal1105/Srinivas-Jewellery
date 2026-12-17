import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { CACHE_TAGS, safeRevalidatePaths, safeRevalidateTags } from "@/server/cache";
import type { z } from "zod";
import type {
  adminBulkProductsSchema,
  adminCreateProductSchema,
  adminHomepagePatchSchema,
  adminMetalRateCreateSchema,
  adminSettingsPatchSchema,
  adminUpdateProductSchema,
} from "@/lib/validation/admin";

export async function writeAuditLog(params: {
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
  const { data, error } = await admin.rpc("fn_admin_save_product", {
    p_actor_id: actorId,
    p_product_id: null,
    p_payload: input,
  });

  if (error) throw error;
  const saved = Array.isArray(data) ? data[0] : data;
  if (!saved) {
    throw new Error("Failed to create product.");
  }

  const product = {
    id: String(saved.id),
    sku: String(saved.sku),
    slug: String(saved.slug),
    status: saved.status as "draft" | "published",
  };

  if (product.status === "published") {
    safeRevalidateTags([CACHE_TAGS.catalogue, CACHE_TAGS.product(product.slug)]);
    safeRevalidatePaths(["/en", "/te", "/en/jewellery", "/te/jewellery", "/sitemap.xml"]);
  }

  return product;
}

export async function updateAdminProductService(
  actorId: string,
  productId: string,
  input: z.infer<typeof adminUpdateProductSchema>,
) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("fn_admin_save_product", {
    p_actor_id: actorId,
    p_product_id: productId,
    p_payload: input,
  });

  if (error) throw error;
  const saved = Array.isArray(data) ? data[0] : data;
  if (!saved) return null;

  const finalSlug = String(saved.slug);
  const oldSlug = String(saved.old_slug ?? finalSlug);

  safeRevalidateTags([
    CACHE_TAGS.catalogue,
    CACHE_TAGS.product(oldSlug),
    CACHE_TAGS.product(finalSlug),
  ]);
  safeRevalidatePaths([
    "/en",
    "/te",
    "/en/jewellery",
    "/te/jewellery",
    `/en/product/${finalSlug}`,
    `/te/product/${finalSlug}`,
    "/sitemap.xml",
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
  safeRevalidatePaths(["/en", "/te", "/en/jewellery", "/te/jewellery"]);
  return existing;
}

export async function restoreAdminProductService(
  actorId: string,
  productId: string,
) {
  const admin = createSupabaseAdminClient();
  const { data: existing, error } = await admin
    .from("products")
    .update({ is_archived: false, status: "draft" })
    .eq("id", productId)
    .select("id, slug")
    .maybeSingle();

  if (error) throw error;
  if (!existing) return null;

  await writeAuditLog({
    actorId,
    action: "product.restore",
    entityType: "product",
    entityId: productId,
    metadata: { slug: existing.slug },
  });

  safeRevalidateTags([CACHE_TAGS.catalogue, CACHE_TAGS.product(existing.slug)]);
  return existing;
}

export async function bulkAdminProductsService(
  actorId: string,
  input: z.infer<typeof adminBulkProductsSchema>,
) {
  const admin = createSupabaseAdminClient();
  let updatedCount = 0;

  if (input.action === "archive") {
    const { data, error } = await admin
      .from("products")
      .update({ is_archived: true, status: "draft" })
      .in("id", input.productIds)
      .select("id");
    if (error) throw error;
    updatedCount = (data ?? []).length;
  } else if (input.action === "restore") {
    const { data, error } = await admin
      .from("products")
      .update({ is_archived: false, status: "draft" })
      .in("id", input.productIds)
      .select("id");
    if (error) throw error;
    updatedCount = (data ?? []).length;
  } else if (input.action === "draft") {
    const { data, error } = await admin
      .from("products")
      .update({ status: "draft" })
      .in("id", input.productIds)
      .select("id");
    if (error) throw error;
    updatedCount = (data ?? []).length;
  } else if (input.action === "publish") {
    // Only publish products with at least 1 image and English title
    const { data: candidates, error: candErr } = await admin
      .from("products")
      .select("id, published_at, product_media(media_role), product_translations(locale, title)")
      .in("id", input.productIds)
      .eq("is_archived", false);
    if (candErr) throw candErr;

    for (const item of candidates ?? []) {
      const hasImage = ((item.product_media ?? []) as Array<{ media_role: string }>).some(
        (m) => m.media_role === "image",
      );
      const hasEnTitle = ((item.product_translations ?? []) as Array<{ locale: string; title: string }>).some(
        (t) => t.locale === "en" && Boolean(t.title?.trim()),
      );
      if (!hasImage || !hasEnTitle) continue;
      const { error: pubErr } = await admin
        .from("products")
        .update({
          status: "published",
          published_at: item.published_at ?? new Date().toISOString(),
        })
        .eq("id", item.id);
      if (pubErr) throw pubErr;
      updatedCount += 1;
    }
  } else if (input.action === "assign_collection" && input.collectionId) {
    const rows = input.productIds.map((pid, idx) => ({
      product_id: pid,
      collection_id: input.collectionId!,
      sort_order: idx + 1,
    }));
    const { error } = await admin
      .from("product_collections")
      .upsert(rows, { onConflict: "product_id,collection_id" });
    if (error) throw error;
    updatedCount = input.productIds.length;
  }

  await writeAuditLog({
    actorId,
    action: `product.bulk_${input.action}`,
    entityType: "product",
    metadata: {
      count: updatedCount,
      requestedCount: input.productIds.length,
      collectionId: input.collectionId ?? null,
    },
  });

  safeRevalidateTags([CACHE_TAGS.catalogue, CACHE_TAGS.collections]);
  safeRevalidatePaths(["/en", "/te", "/en/jewellery", "/te/jewellery"]);
  return { updatedCount };
}

export async function updateAdminHomepageSectionsService(
  actorId: string,
  input: z.infer<typeof adminHomepagePatchSchema>,
) {
  const admin = createSupabaseAdminClient();

  const results = await Promise.all(
    input.sections.map((s) =>
      admin
        .from("homepage_sections")
        .update({
          display_order: s.displayOrder,
          is_enabled: s.isEnabled,
          ...(s.titleEn !== undefined ? { title_en: s.titleEn } : {}),
          ...(s.titleTe !== undefined ? { title_te: s.titleTe } : {}),
          ...(s.subtitleEn !== undefined ? { subtitle_en: s.subtitleEn } : {}),
          ...(s.subtitleTe !== undefined ? { subtitle_te: s.subtitleTe } : {}),
          ...(s.mediaId !== undefined ? { media_id: s.mediaId } : {}),
          ...(s.contentJson !== undefined ? { content_json: s.contentJson } : {}),
        })
        .eq("section_key", s.sectionKey),
    ),
  );
  for (const res of results) {
    if (res.error) throw res.error;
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
  if (input.logoMediaId !== undefined) payload.logo_media_id = input.logoMediaId;
  if (input.whatsappNumber !== undefined) payload.whatsapp_number = input.whatsappNumber;
  if (input.phoneDisplay !== undefined) payload.phone_display = input.phoneDisplay;
  if (input.email !== undefined) payload.email = input.email;
  if (input.addressEn !== undefined) payload.address_en = input.addressEn;
  if (input.addressTe !== undefined) payload.address_te = input.addressTe;
  if (input.businessHoursEn !== undefined) payload.business_hours_en = input.businessHoursEn;
  if (input.businessHoursTe !== undefined) payload.business_hours_te = input.businessHoursTe;
  if (input.googleMapsEmbedUrl !== undefined)
    payload.google_maps_embed_url = input.googleMapsEmbedUrl;
  if (input.googleMapsLink !== undefined) payload.google_maps_link = input.googleMapsLink;
  if (input.googleBusinessProfileUrl !== undefined)
    payload.google_business_profile_url = input.googleBusinessProfileUrl;
  if (input.socialLinksJson !== undefined) payload.social_links_json = input.socialLinksJson;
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
  safeRevalidatePaths(["/en", "/te", "/en/contact", "/te/contact"]);
  return data;
}
