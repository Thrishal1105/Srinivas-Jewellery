import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  AvailabilityStatus,
  OccasionSlug,
  PublicationStatus,
} from "@/types/catalogue";
import type {
  AttributeDataType,
  HomepageSectionType,
  MediaResourceType,
  MetalRateType,
} from "@/lib/supabase/types";

export interface AdminDashboardStats {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  archivedProducts: number;
  inStockCount: number;
  outOfStockCount: number;
  madeToOrderCount: number;
  categoriesCount: number;
  collectionsCount: number;
  mediaCount: number;
  missingTeluguProducts: number;
  recentProducts: Array<{
    id: string;
    titleEn: string;
    materialName: string;
    categoryName: string;
    status: PublicationStatus;
    primaryImageUrl: string | null;
  }>;
  recentMedia: Array<{
    id: string;
    secureUrl: string;
    altTextEn: string | null;
    cloudinaryPublicId: string;
    resourceType: MediaResourceType;
  }>;
  latestMetalRates: Array<{
    id: string;
    metalType: MetalRateType;
    rateInr: number;
    unit: string;
    recordedAt: string;
  }>;
  recentLogs: AdminAuditLogEntry[];
}

export interface AdminAuditLogEntry {
  id: string;
  actorId: string | null;
  actorName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadataJson: Record<string, unknown>;
  createdAt: string;
}

export interface AdminProductListItem {
  id: string;
  sku: string;
  slug: string;
  materialId: string;
  materialName: string;
  categoryId: string;
  categoryName: string;
  occasion: OccasionSlug | null;
  purityCode: string | null;
  weightGrams: number | null;
  availabilityStatus: AvailabilityStatus;
  isFeatured: boolean;
  isBestseller: boolean;
  status: PublicationStatus;
  isArchived: boolean;
  titleEn: string;
  titleTe: string | null;
  hasApprovedTe: boolean;
  primaryImageUrl: string | null;
  imageCount: number;
  hasVideo: boolean;
  collectionIds?: string[];
  updatedAt: string;
}

export interface AdminMediaUsageRef {
  kind: "product" | "material" | "category" | "collection" | "site_logo";
  label: string;
  href: string;
}

export interface AdminMediaItem {
  id: string;
  cloudinaryPublicId: string;
  secureUrl: string;
  resourceType: MediaResourceType;
  fileFormat: string;
  width: number;
  height: number;
  fileSizeBytes: number;
  altTextEn: string | null;
  altTextTe: string | null;
  sourceReference: string | null;
  usagePermission: string;
  isAiGenerated: boolean;
  usages?: AdminMediaUsageRef[];
  createdAt: string;
}

export interface AdminProductDetail {
  id: string;
  sku: string;
  slug: string;
  materialId: string;
  categoryId: string;
  occasion: OccasionSlug | null;
  purityCode: string | null;
  weightGrams: number | null;
  availabilityStatus: AvailabilityStatus;
  isFeatured: boolean;
  isBestseller: boolean;
  status: PublicationStatus;
  isArchived: boolean;
  publishedAt: string | null;
  updatedAt: string;
  translations: {
    en: {
      title: string;
      description: string;
      seoTitle: string;
      seoDescription: string;
    };
    te: {
      title: string;
      description: string;
      seoTitle: string;
      seoDescription: string;
      isAiDraft: boolean;
      isApproved: boolean;
    };
  };
  media: Array<{
    mediaId: string;
    mediaRole: MediaResourceType;
    isPrimary: boolean;
    sortOrder: number;
    altTextOverrideEn: string;
    altTextOverrideTe: string;
    secureUrl: string;
    cloudinaryPublicId: string;
    isAiGenerated: boolean;
  }>;
  collectionIds: string[];
  attributes: Array<{
    attributeKey: string;
    valueText: string;
    valueNumeric: string;
    valueBoolean: boolean | null;
    unit: string;
  }>;
}

export interface AdminMaterialItem {
  id: string;
  slug: string;
  nameEn: string;
  nameTe: string | null;
  descriptionEn: string | null;
  descriptionTe: string | null;
  coverMediaId: string | null;
  coverUrl: string | null;
  displayOrder: number;
  isActive: boolean;
}

export interface AdminAttributeDefinitionItem {
  id: string;
  key: string;
  labelEn: string;
  labelTe: string | null;
  dataType: AttributeDataType;
  unit: string | null;
  allowedValues: string[] | null;
  isFilterable: boolean;
  displayOrder: number;
}

export interface AdminCategoryItem {
  id: string;
  slug: string;
  nameEn: string;
  nameTe: string | null;
  descriptionEn: string | null;
  descriptionTe: string | null;
  imageMediaId: string | null;
  imageUrl: string | null;
  seoTitleEn: string | null;
  seoTitleTe: string | null;
  seoDescEn: string | null;
  seoDescTe: string | null;
  displayOrder: number;
  isActive: boolean;
  attributeBindings: Array<{
    attributeId: string;
    key: string;
    labelEn: string;
    dataType: AttributeDataType;
    unit: string | null;
    allowedValues: string[] | null;
    isRequired: boolean;
    displayOrder: number;
  }>;
}

export interface AdminCollectionItem {
  id: string;
  slug: string;
  nameEn: string;
  nameTe: string | null;
  descriptionEn: string | null;
  descriptionTe: string | null;
  bannerMediaId: string | null;
  bannerUrl: string | null;
  promoVideoMediaId: string | null;
  promoVideoUrl: string | null;
  isFeatured: boolean;
  displayOrder: number;
  status: PublicationStatus;
  productCount: number;
}

export interface AdminHomepageSectionItem {
  id: string;
  sectionKey: string;
  sectionType: HomepageSectionType;
  titleEn: string | null;
  titleTe: string | null;
  subtitleEn: string | null;
  subtitleTe: string | null;
  contentJson: Record<string, unknown>;
  mediaId: string | null;
  mediaUrl: string | null;
  displayOrder: number;
  isEnabled: boolean;
  updatedAt: string;
}

export interface AdminPageItem {
  id: string;
  slug: string;
  status: PublicationStatus;
  updatedAt: string;
  translations: {
    en: {
      title: string;
      contentJson: Record<string, unknown>;
      seoTitle: string | null;
      seoDescription: string | null;
      isApproved: boolean;
    } | null;
    te: {
      title: string;
      contentJson: Record<string, unknown>;
      seoTitle: string | null;
      seoDescription: string | null;
      isApproved: boolean;
    } | null;
  };
}

export interface AdminNavigationItem {
  id: string;
  location: "header" | "mega_menu" | "footer";
  parentId: string | null;
  labelEn: string;
  labelTe: string | null;
  href: string;
  categoryId: string | null;
  imageMediaId: string | null;
  imageUrl: string | null;
  displayOrder: number;
  isEnabled: boolean;
}

export interface AdminTranslationItem {
  entityType:
    | "product"
    | "category"
    | "collection"
    | "material"
    | "page"
    | "homepage_section"
    | "navigation_item";
  entityId: string;
  label: string;
  slugOrKey: string;
  titleEn: string;
  descriptionEn: string | null;
  titleTe: string | null;
  descriptionTe: string | null;
  seoTitleTe: string | null;
  seoDescriptionTe: string | null;
  isAiDraft: boolean;
  isApproved: boolean;
  statusLabel: "missing" | "unapproved" | "ai_draft" | "approved";
}

export interface AdminReviewItem {
  id: string;
  customerName: string;
  rating: number;
  reviewTextEn: string;
  reviewTextTe: string | null;
  source: string;
  permissionVerified: boolean;
  isApproved: boolean;
  reviewedAt: string | null;
  displayOrder: number;
  createdAt: string;
}

export interface AdminImportJobItem {
  id: string;
  sourceType: "csv_excel" | "authorized_external";
  sourceIdentifier: string;
  status: string;
  totalRows: number;
  importedDrafts: number;
  skippedDuplicates: number;
  failedRows: number;
  reportJson: Record<string, unknown>;
  createdAt: string;
  completedAt: string | null;
}

export interface AdminSlugRedirectItem {
  id: string;
  entityType: "product" | "category" | "collection";
  oldSlug: string;
  newSlug: string;
  createdAt: string;
}

export interface AdminSeoAuditSummary {
  missingProductSeo: Array<{ id: string; slug: string; title: string; issue: string }>;
  missingCategorySeo: Array<{ id: string; slug: string; name: string; issue: string }>;
  missingMediaAlt: Array<{ id: string; publicId: string; resourceType: MediaResourceType }>;
  redirects: AdminSlugRedirectItem[];
}

export interface AdminSiteSettingsFull {
  businessNameEn: string;
  businessNameTe: string | null;
  logoMediaId: string | null;
  logoUrl: string | null;
  whatsappNumber: string;
  phoneDisplay: string | null;
  email: string | null;
  addressEn: string | null;
  addressTe: string | null;
  businessHoursEn: string | null;
  businessHoursTe: string | null;
  googleMapsEmbedUrl: string | null;
  googleMapsLink: string | null;
  googleBusinessProfileUrl: string | null;
  socialLinksJson: Record<string, string>;
  floatingWhatsappEnabled: boolean;
  metalRateBarEnabled: boolean;
}

export async function repoGetDashboardStats(): Promise<AdminDashboardStats> {
  const admin = createSupabaseAdminClient();
  const [
    { data: productsRows },
    { count: categoriesCount },
    { count: collectionsCount },
    { count: mediaCount },
    { data: ratesRows },
    { data: logsRows },
    { data: teRows },
    { data: recentProductsRows },
    { data: recentMediaRows },
  ] = await Promise.all([
    admin.from("products").select("id, status, is_archived, availability_status"),
    admin.from("categories").select("*", { count: "exact", head: true }),
    admin.from("collections").select("*", { count: "exact", head: true }),
    admin.from("media_library").select("*", { count: "exact", head: true }),
    admin
      .from("metal_rates")
      .select("id, metal_type, rate_inr, unit, recorded_at")
      .order("recorded_at", { ascending: false })
      .limit(20),
    admin
      .from("audit_logs")
      .select("id, actor_id, action, entity_type, entity_id, metadata_json, created_at, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("product_translations")
      .select("product_id, locale, is_approved")
      .eq("locale", "te"),
    admin
      .from("products")
      .select(
        "id, status, updated_at, materials(name_en), categories(name_en), product_translations(locale, title), product_media(media_role, is_primary, media_library!product_media_media_id_fkey(secure_url))",
      )
      .eq("is_archived", false)
      .order("created_at", { ascending: false })
      .limit(4),
    admin
      .from("media_library")
      .select("id, secure_url, alt_text_en, cloudinary_public_id, resource_type")
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  const products = productsRows ?? [];
  const activeProducts = products.filter((p) => !p.is_archived);
  const approvedTeIds = new Set(
    (teRows ?? [])
      .filter((t) => t.is_approved)
      .map((t) => String(t.product_id)),
  );

  const latestByType = new Map<string, AdminDashboardStats["latestMetalRates"][number]>();
  for (const r of ratesRows ?? []) {
    const type = String(r.metal_type) as MetalRateType;
    if (!latestByType.has(type)) {
      latestByType.set(type, {
        id: String(r.id),
        metalType: type,
        rateInr: Number(r.rate_inr),
        unit: String(r.unit),
        recordedAt: String(r.recorded_at),
      });
    }
  }

  return {
    totalProducts: products.length,
    publishedProducts: activeProducts.filter((p) => p.status === "published").length,
    draftProducts: activeProducts.filter((p) => p.status === "draft").length,
    archivedProducts: products.filter((p) => p.is_archived).length,
    inStockCount: activeProducts.filter((p) => p.availability_status === "in_stock").length,
    outOfStockCount: activeProducts.filter((p) => p.availability_status === "out_of_stock").length,
    madeToOrderCount: activeProducts.filter((p) => p.availability_status === "made_to_order").length,
    categoriesCount: categoriesCount ?? 0,
    collectionsCount: collectionsCount ?? 0,
    mediaCount: mediaCount ?? 0,
    missingTeluguProducts: activeProducts.filter((p) => !approvedTeIds.has(String(p.id))).length,
    recentProducts: (recentProductsRows ?? []).map((row) => {
      const trs = (row.product_translations ?? []) as Array<{ locale: string; title: string }>;
      const enTr = trs.find((t) => t.locale === "en");
      const media = (row.product_media ?? []) as Array<{
        media_role: string;
        is_primary: boolean;
        media_library?: { secure_url?: string } | null;
      }>;
      const images = media.filter((m) => m.media_role === "image");
      const primary = images.find((m) => m.is_primary) ?? images[0];
      return {
        id: String(row.id),
        titleEn: enTr?.title ?? "Untitled jewellery",
        materialName:
          row.materials && typeof row.materials === "object" && "name_en" in row.materials
            ? String((row.materials as { name_en?: string }).name_en ?? "")
            : "",
        categoryName:
          row.categories && typeof row.categories === "object" && "name_en" in row.categories
            ? String((row.categories as { name_en?: string }).name_en ?? "")
            : "",
        status: row.status as PublicationStatus,
        primaryImageUrl: primary?.media_library?.secure_url ?? null,
      };
    }),
    recentMedia: (recentMediaRows ?? []).map((m) => ({
      id: String(m.id),
      secureUrl: String(m.secure_url),
      altTextEn: m.alt_text_en ? String(m.alt_text_en) : null,
      cloudinaryPublicId: String(m.cloudinary_public_id),
      resourceType: m.resource_type as MediaResourceType,
    })),
    latestMetalRates: (["gold_22k", "gold_24k", "silver"] as const)
      .map((t) => latestByType.get(t))
      .filter((v): v is AdminDashboardStats["latestMetalRates"][number] => Boolean(v)),
    recentLogs: (logsRows ?? []).map((row) => ({
      id: String(row.id),
      actorId: row.actor_id ? String(row.actor_id) : null,
      actorName:
        row.profiles && typeof row.profiles === "object" && "full_name" in row.profiles
          ? String((row.profiles as { full_name?: string }).full_name ?? "Owner")
          : "Owner",
      action: String(row.action),
      entityType: String(row.entity_type),
      entityId: row.entity_id ? String(row.entity_id) : null,
      metadataJson: (row.metadata_json as Record<string, unknown>) ?? {},
      createdAt: String(row.created_at),
    })),
  };
}

export async function repoListAdminProducts(): Promise<AdminProductListItem[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("products")
    .select(
      "id, sku, slug, material_id, category_id, occasion, purity_code, weight_grams, availability_status, is_featured, is_bestseller, status, is_archived, updated_at, materials(name_en), categories(name_en), product_translations(locale, title, is_approved), product_collections(collection_id), product_media(media_role, is_primary, media_library!product_media_media_id_fkey(secure_url))",
    )
    .order("updated_at", { ascending: false })
    .limit(500);

  if (error) throw error;

  return (data ?? []).map((row) => {
    const trs = (row.product_translations ?? []) as Array<{
      locale: string;
      title: string;
      is_approved: boolean;
    }>;
    const enTr = trs.find((t) => t.locale === "en");
    const teTr = trs.find((t) => t.locale === "te");
    const media = (row.product_media ?? []) as Array<{
      media_role: string;
      is_primary: boolean;
      media_library?: { secure_url?: string } | null;
    }>;
    const images = media.filter((m) => m.media_role === "image");
    const primary = images.find((m) => m.is_primary) ?? images[0];

    return {
      id: String(row.id),
      sku: String(row.sku),
      slug: String(row.slug),
      materialId: String(row.material_id),
      materialName:
        row.materials && typeof row.materials === "object" && "name_en" in row.materials
          ? String((row.materials as { name_en?: string }).name_en ?? "")
          : "",
      categoryId: String(row.category_id),
      categoryName:
        row.categories && typeof row.categories === "object" && "name_en" in row.categories
          ? String((row.categories as { name_en?: string }).name_en ?? "")
          : "",
      occasion: (row.occasion as OccasionSlug | null) ?? null,
      purityCode: row.purity_code ? String(row.purity_code) : null,
      weightGrams: row.weight_grams !== null ? Number(row.weight_grams) : null,
      availabilityStatus: row.availability_status as AvailabilityStatus,
      isFeatured: Boolean(row.is_featured),
      isBestseller: Boolean(row.is_bestseller),
      status: row.status as PublicationStatus,
      isArchived: Boolean(row.is_archived),
      titleEn: enTr?.title ?? String(row.slug),
      titleTe: teTr?.title ?? null,
      hasApprovedTe: Boolean(teTr?.title && teTr.is_approved),
      primaryImageUrl: primary?.media_library?.secure_url ?? null,
      imageCount: images.length,
      hasVideo: media.some((m) => m.media_role === "video"),
      collectionIds: ((row.product_collections ?? []) as Array<{ collection_id: string }>).map(
        (c) => String(c.collection_id),
      ),
      updatedAt: String(row.updated_at),
    };
  });
}

export async function repoGetAdminProductById(
  productId: string,
): Promise<AdminProductDetail | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("products")
    .select(
      "id, sku, slug, material_id, category_id, occasion, purity_code, weight_grams, availability_status, is_featured, is_bestseller, status, is_archived, published_at, updated_at, product_translations(locale, title, description, seo_title, seo_description, is_ai_draft, is_approved), product_media(media_id, media_role, is_primary, sort_order, alt_text_override_en, alt_text_override_te, media_library!product_media_media_id_fkey(secure_url, cloudinary_public_id, is_ai_generated)), product_collections(collection_id), product_attributes(value_text, value_numeric, value_boolean, unit, attribute_definitions(key))",
    )
    .eq("id", productId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const trs = (data.product_translations ?? []) as Array<{
    locale: string;
    title: string;
    description: string | null;
    seo_title: string | null;
    seo_description: string | null;
    is_ai_draft: boolean;
    is_approved: boolean;
  }>;
  const enTr = trs.find((t) => t.locale === "en");
  const teTr = trs.find((t) => t.locale === "te");

  const mediaRows = ((data.product_media ?? []) as Array<{
    media_id: string;
    media_role: MediaResourceType;
    is_primary: boolean;
    sort_order: number;
    alt_text_override_en: string | null;
    alt_text_override_te: string | null;
    media_library?: {
      secure_url?: string;
      cloudinary_public_id?: string;
      is_ai_generated?: boolean;
    } | null;
  }>).sort((a, b) => a.sort_order - b.sort_order);

  return {
    id: String(data.id),
    sku: String(data.sku),
    slug: String(data.slug),
    materialId: String(data.material_id),
    categoryId: String(data.category_id),
    occasion: (data.occasion as OccasionSlug | null) ?? null,
    purityCode: data.purity_code ? String(data.purity_code) : null,
    weightGrams: data.weight_grams !== null ? Number(data.weight_grams) : null,
    availabilityStatus: data.availability_status as AvailabilityStatus,
    isFeatured: Boolean(data.is_featured),
    isBestseller: Boolean(data.is_bestseller),
    status: data.status as PublicationStatus,
    isArchived: Boolean(data.is_archived),
    publishedAt: data.published_at ? String(data.published_at) : null,
    updatedAt: String(data.updated_at),
    translations: {
      en: {
        title: enTr?.title ?? "",
        description: enTr?.description ?? "",
        seoTitle: enTr?.seo_title ?? "",
        seoDescription: enTr?.seo_description ?? "",
      },
      te: {
        title: teTr?.title ?? "",
        description: teTr?.description ?? "",
        seoTitle: teTr?.seo_title ?? "",
        seoDescription: teTr?.seo_description ?? "",
        isAiDraft: Boolean(teTr?.is_ai_draft),
        isApproved: teTr ? Boolean(teTr.is_approved) : true,
      },
    },
    media: mediaRows.map((m) => ({
      mediaId: String(m.media_id),
      mediaRole: m.media_role,
      isPrimary: Boolean(m.is_primary),
      sortOrder: Number(m.sort_order),
      altTextOverrideEn: m.alt_text_override_en ?? "",
      altTextOverrideTe: m.alt_text_override_te ?? "",
      secureUrl: m.media_library?.secure_url ?? "",
      cloudinaryPublicId: m.media_library?.cloudinary_public_id ?? "",
      isAiGenerated: Boolean(m.media_library?.is_ai_generated),
    })),
    collectionIds: ((data.product_collections ?? []) as Array<{ collection_id: string }>).map((c) =>
      String(c.collection_id),
    ),
    attributes: ((data.product_attributes ?? []) as Array<{
      value_text: string | null;
      value_numeric: number | null;
      value_boolean: boolean | null;
      unit: string | null;
      attribute_definitions?: { key?: string } | null;
    }>)
      .filter((a) => Boolean(a.attribute_definitions?.key))
      .map((a) => ({
        attributeKey: String(a.attribute_definitions!.key!),
        valueText: a.value_text ?? "",
        valueNumeric: a.value_numeric !== null ? String(a.value_numeric) : "",
        valueBoolean: a.value_boolean,
        unit: a.unit ?? "",
      })),
  };
}

export async function repoListMediaLibrary(): Promise<AdminMediaItem[]> {
  const admin = createSupabaseAdminClient();
  const [
    { data, error },
    { data: pmRows },
    { data: matRows },
    { data: catRows },
    { data: colRows },
    { data: settingsRow },
  ] = await Promise.all([
    admin.from("media_library").select("*").order("created_at", { ascending: false }).limit(500),
    admin
      .from("product_media")
      .select("media_id, product_id, products(product_translations(locale, title))")
      .limit(2000),
    admin.from("materials").select("id, name_en, cover_media_id"),
    admin.from("categories").select("id, name_en, image_media_id"),
    admin.from("collections").select("id, name_en, banner_media_id, promo_video_media_id"),
    admin.from("site_settings").select("logo_media_id").eq("id", 1).maybeSingle(),
  ]);

  if (error) throw error;

  const usageMap = new Map<string, AdminMediaUsageRef[]>();
  const addUsage = (mediaId: string | null | undefined, ref: AdminMediaUsageRef) => {
    if (!mediaId) return;
    const key = String(mediaId);
    const list = usageMap.get(key) ?? [];
    if (!list.some((x) => x.kind === ref.kind && x.href === ref.href)) {
      list.push(ref);
      usageMap.set(key, list);
    }
  };

  for (const pm of pmRows ?? []) {
    const prod = pm.products as { product_translations?: Array<{ locale: string; title: string }> } | null;
    const enTitle =
      prod?.product_translations?.find((t) => t.locale === "en")?.title ?? "Jewellery item";
    addUsage(String(pm.media_id), {
      kind: "product",
      label: enTitle,
      href: `/admin/products/${pm.product_id}`,
    });
  }
  for (const m of matRows ?? []) {
    addUsage(m.cover_media_id ? String(m.cover_media_id) : null, {
      kind: "material",
      label: `${m.name_en} (Material)`,
      href: "/admin/materials",
    });
  }
  for (const c of catRows ?? []) {
    addUsage(c.image_media_id ? String(c.image_media_id) : null, {
      kind: "category",
      label: `${c.name_en} (Category)`,
      href: "/admin/categories",
    });
  }
  for (const col of colRows ?? []) {
    addUsage(col.banner_media_id ? String(col.banner_media_id) : null, {
      kind: "collection",
      label: `${col.name_en} (Collection)`,
      href: "/admin/collections",
    });
    addUsage(col.promo_video_media_id ? String(col.promo_video_media_id) : null, {
      kind: "collection",
      label: `${col.name_en} (Collection video)`,
      href: "/admin/collections",
    });
  }
  if (settingsRow?.logo_media_id) {
    addUsage(String(settingsRow.logo_media_id), {
      kind: "site_logo",
      label: "Showroom logo",
      href: "/admin/settings",
    });
  }

  return (data ?? []).map((row) => {
    const id = String(row.id);
    return {
      id,
      cloudinaryPublicId: String(row.cloudinary_public_id),
      secureUrl: String(row.secure_url),
      resourceType: row.resource_type as MediaResourceType,
      fileFormat: String(row.file_format),
      width: Number(row.width),
      height: Number(row.height),
      fileSizeBytes: Number(row.file_size_bytes),
      altTextEn: row.alt_text_en ? String(row.alt_text_en) : null,
      altTextTe: row.alt_text_te ? String(row.alt_text_te) : null,
      sourceReference: row.source_reference ? String(row.source_reference) : null,
      usagePermission: String(row.usage_permission),
      isAiGenerated: Boolean(row.is_ai_generated),
      usages: usageMap.get(id) ?? [],
      createdAt: String(row.created_at),
    };
  });
}

export async function repoListMaterials(): Promise<AdminMaterialItem[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("materials")
    .select("*, media_library:cover_media_id(secure_url)")
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    slug: String(row.slug),
    nameEn: String(row.name_en),
    nameTe: row.name_te ? String(row.name_te) : null,
    descriptionEn: row.description_en ? String(row.description_en) : null,
    descriptionTe: row.description_te ? String(row.description_te) : null,
    coverMediaId: row.cover_media_id ? String(row.cover_media_id) : null,
    coverUrl:
      row.media_library && typeof row.media_library === "object" && "secure_url" in row.media_library
        ? String((row.media_library as { secure_url?: string }).secure_url ?? "")
        : null,
    displayOrder: Number(row.display_order),
    isActive: Boolean(row.is_active),
  }));
}

export async function repoListAttributeDefinitions(): Promise<AdminAttributeDefinitionItem[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("attribute_definitions")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    key: String(row.key),
    labelEn: String(row.label_en),
    labelTe: row.label_te ? String(row.label_te) : null,
    dataType: row.data_type as AttributeDataType,
    unit: row.unit ? String(row.unit) : null,
    allowedValues: Array.isArray(row.allowed_values)
      ? (row.allowed_values as string[])
      : null,
    isFilterable: Boolean(row.is_filterable),
    displayOrder: Number(row.display_order),
  }));
}

export async function repoListCategoriesWithAttributes(): Promise<AdminCategoryItem[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("categories")
    .select(
      "*, media_library:image_media_id(secure_url), category_attributes(is_required, display_order, attribute_definitions(id, key, label_en, data_type, unit, allowed_values))",
    )
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => {
    const bindings = ((row.category_attributes ?? []) as Array<{
      is_required: boolean;
      display_order: number;
      attribute_definitions?: {
        id: string;
        key: string;
        label_en: string;
        data_type: AttributeDataType;
        unit: string | null;
        allowed_values: string[] | null;
      } | null;
    }>)
      .filter((b) => Boolean(b.attribute_definitions))
      .sort((a, b) => a.display_order - b.display_order)
      .map((b) => ({
        attributeId: String(b.attribute_definitions!.id),
        key: String(b.attribute_definitions!.key),
        labelEn: String(b.attribute_definitions!.label_en),
        dataType: b.attribute_definitions!.data_type,
        unit: b.attribute_definitions!.unit,
        allowedValues: Array.isArray(b.attribute_definitions!.allowed_values)
          ? b.attribute_definitions!.allowed_values
          : null,
        isRequired: Boolean(b.is_required),
        displayOrder: Number(b.display_order),
      }));

    return {
      id: String(row.id),
      slug: String(row.slug),
      nameEn: String(row.name_en),
      nameTe: row.name_te ? String(row.name_te) : null,
      descriptionEn: row.description_en ? String(row.description_en) : null,
      descriptionTe: row.description_te ? String(row.description_te) : null,
      imageMediaId: row.image_media_id ? String(row.image_media_id) : null,
      imageUrl:
        row.media_library && typeof row.media_library === "object" && "secure_url" in row.media_library
          ? String((row.media_library as { secure_url?: string }).secure_url ?? "")
          : null,
      seoTitleEn: row.seo_title_en ? String(row.seo_title_en) : null,
      seoTitleTe: row.seo_title_te ? String(row.seo_title_te) : null,
      seoDescEn: row.seo_desc_en ? String(row.seo_desc_en) : null,
      seoDescTe: row.seo_desc_te ? String(row.seo_desc_te) : null,
      displayOrder: Number(row.display_order),
      isActive: Boolean(row.is_active),
      attributeBindings: bindings,
    };
  });
}

export async function repoListCollectionsWithCounts(): Promise<AdminCollectionItem[]> {
  const admin = createSupabaseAdminClient();
  const [{ data: cols, error }, { data: joins }] = await Promise.all([
    admin
      .from("collections")
      .select(
        "*, banner:banner_media_id(secure_url), promo:promo_video_media_id(secure_url)",
      )
      .order("display_order", { ascending: true }),
    admin.from("product_collections").select("collection_id"),
  ]);

  if (error) throw error;
  const counts = new Map<string, number>();
  for (const j of joins ?? []) {
    const id = String(j.collection_id);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return (cols ?? []).map((row) => ({
    id: String(row.id),
    slug: String(row.slug),
    nameEn: String(row.name_en),
    nameTe: row.name_te ? String(row.name_te) : null,
    descriptionEn: row.description_en ? String(row.description_en) : null,
    descriptionTe: row.description_te ? String(row.description_te) : null,
    bannerMediaId: row.banner_media_id ? String(row.banner_media_id) : null,
    bannerUrl:
      row.banner && typeof row.banner === "object" && "secure_url" in row.banner
        ? String((row.banner as { secure_url?: string }).secure_url ?? "")
        : null,
    promoVideoMediaId: row.promo_video_media_id ? String(row.promo_video_media_id) : null,
    promoVideoUrl:
      row.promo && typeof row.promo === "object" && "secure_url" in row.promo
        ? String((row.promo as { secure_url?: string }).secure_url ?? "")
        : null,
    isFeatured: Boolean(row.is_featured),
    displayOrder: Number(row.display_order),
    status: row.status as PublicationStatus,
    productCount: counts.get(String(row.id)) ?? 0,
  }));
}

export async function repoListHomepageSectionsAdmin(): Promise<AdminHomepageSectionItem[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("homepage_sections")
    .select("*, media_library:media_id(secure_url)")
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    sectionKey: String(row.section_key),
    sectionType: row.section_type as HomepageSectionType,
    titleEn: row.title_en ? String(row.title_en) : null,
    titleTe: row.title_te ? String(row.title_te) : null,
    subtitleEn: row.subtitle_en ? String(row.subtitle_en) : null,
    subtitleTe: row.subtitle_te ? String(row.subtitle_te) : null,
    contentJson: (row.content_json as Record<string, unknown>) ?? {},
    mediaId: row.media_id ? String(row.media_id) : null,
    mediaUrl:
      row.media_library && typeof row.media_library === "object" && "secure_url" in row.media_library
        ? String((row.media_library as { secure_url?: string }).secure_url ?? "")
        : null,
    displayOrder: Number(row.display_order),
    isEnabled: Boolean(row.is_enabled),
    updatedAt: String(row.updated_at),
  }));
}

export async function repoListPagesAdmin(): Promise<AdminPageItem[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("pages")
    .select("id, slug, status, updated_at, page_translations(locale, title, content_json, seo_title, seo_description, is_approved)")
    .order("slug", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => {
    const trs = (row.page_translations ?? []) as Array<{
      locale: "en" | "te";
      title: string;
      content_json: Record<string, unknown>;
      seo_title: string | null;
      seo_description: string | null;
      is_approved: boolean;
    }>;
    const mapTr = (loc: "en" | "te") => {
      const tr = trs.find((t) => t.locale === loc);
      return tr
        ? {
            title: String(tr.title),
            contentJson: (tr.content_json as Record<string, unknown>) ?? {},
            seoTitle: tr.seo_title ? String(tr.seo_title) : null,
            seoDescription: tr.seo_description ? String(tr.seo_description) : null,
            isApproved: Boolean(tr.is_approved),
          }
        : null;
    };
    return {
      id: String(row.id),
      slug: String(row.slug),
      status: row.status as PublicationStatus,
      updatedAt: String(row.updated_at),
      translations: { en: mapTr("en"), te: mapTr("te") },
    };
  });
}

export async function repoListNavigationAdmin(): Promise<AdminNavigationItem[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("navigation_items")
    .select("*, media_library:image_media_id(secure_url)")
    .order("location", { ascending: true })
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    location: row.location as "header" | "mega_menu" | "footer",
    parentId: row.parent_id ? String(row.parent_id) : null,
    labelEn: String(row.label_en),
    labelTe: row.label_te ? String(row.label_te) : null,
    href: String(row.href),
    categoryId: row.category_id ? String(row.category_id) : null,
    imageMediaId: row.image_media_id ? String(row.image_media_id) : null,
    imageUrl:
      row.media_library && typeof row.media_library === "object" && "secure_url" in row.media_library
        ? String((row.media_library as { secure_url?: string }).secure_url ?? "")
        : null,
    displayOrder: Number(row.display_order),
    isEnabled: Boolean(row.is_enabled),
  }));
}

export async function repoListTranslationBacklog(): Promise<AdminTranslationItem[]> {
  const admin = createSupabaseAdminClient();
  const [
    { data: prodRows },
    { data: matRows },
    { data: catRows },
    { data: colRows },
    { data: secRows },
    { data: pageRows },
  ] = await Promise.all([
    admin
      .from("products")
      .select("id, slug, is_archived, product_translations(locale, title, description, seo_title, seo_description, is_ai_draft, is_approved)"),
    admin.from("materials").select("id, slug, name_en, description_en, name_te, description_te"),
    admin.from("categories").select("id, slug, name_en, description_en, name_te, description_te, seo_title_te, seo_desc_te"),
    admin.from("collections").select("id, slug, name_en, description_en, name_te, description_te"),
    admin.from("homepage_sections").select("id, section_key, title_en, subtitle_en, title_te, subtitle_te"),
    admin.from("pages").select("id, slug, page_translations(locale, title, seo_title, seo_description, is_approved)"),
  ]);

  const items: AdminTranslationItem[] = [];

  for (const p of prodRows ?? []) {
    if (p.is_archived) continue;
    const trs = (p.product_translations ?? []) as Array<{
      locale: string;
      title: string;
      description: string | null;
      seo_title: string | null;
      seo_description: string | null;
      is_ai_draft: boolean;
      is_approved: boolean;
    }>;
    const en = trs.find((t) => t.locale === "en");
    const te = trs.find((t) => t.locale === "te");
    const statusLabel: AdminTranslationItem["statusLabel"] = !te?.title
      ? "missing"
      : !te.is_approved
        ? "unapproved"
        : te.is_ai_draft
          ? "ai_draft"
          : "approved";

    items.push({
      entityType: "product",
      entityId: String(p.id),
      label: "Product",
      slugOrKey: String(p.slug),
      titleEn: en?.title ?? String(p.slug),
      descriptionEn: en?.description ?? null,
      titleTe: te?.title ?? null,
      descriptionTe: te?.description ?? null,
      seoTitleTe: te?.seo_title ?? null,
      seoDescriptionTe: te?.seo_description ?? null,
      isAiDraft: Boolean(te?.is_ai_draft),
      isApproved: Boolean(te?.is_approved),
      statusLabel,
    });
  }

  for (const m of matRows ?? []) {
    items.push({
      entityType: "material",
      entityId: String(m.id),
      label: "Material",
      slugOrKey: String(m.slug),
      titleEn: String(m.name_en),
      descriptionEn: m.description_en ? String(m.description_en) : null,
      titleTe: m.name_te ? String(m.name_te) : null,
      descriptionTe: m.description_te ? String(m.description_te) : null,
      seoTitleTe: null,
      seoDescriptionTe: null,
      isAiDraft: false,
      isApproved: Boolean(m.name_te),
      statusLabel: m.name_te ? "approved" : "missing",
    });
  }

  for (const c of catRows ?? []) {
    items.push({
      entityType: "category",
      entityId: String(c.id),
      label: "Category",
      slugOrKey: String(c.slug),
      titleEn: String(c.name_en),
      descriptionEn: c.description_en ? String(c.description_en) : null,
      titleTe: c.name_te ? String(c.name_te) : null,
      descriptionTe: c.description_te ? String(c.description_te) : null,
      seoTitleTe: c.seo_title_te ? String(c.seo_title_te) : null,
      seoDescriptionTe: c.seo_desc_te ? String(c.seo_desc_te) : null,
      isAiDraft: false,
      isApproved: Boolean(c.name_te),
      statusLabel: c.name_te ? "approved" : "missing",
    });
  }

  for (const col of colRows ?? []) {
    items.push({
      entityType: "collection",
      entityId: String(col.id),
      label: "Collection",
      slugOrKey: String(col.slug),
      titleEn: String(col.name_en),
      descriptionEn: col.description_en ? String(col.description_en) : null,
      titleTe: col.name_te ? String(col.name_te) : null,
      descriptionTe: col.description_te ? String(col.description_te) : null,
      seoTitleTe: null,
      seoDescriptionTe: null,
      isAiDraft: false,
      isApproved: Boolean(col.name_te),
      statusLabel: col.name_te ? "approved" : "missing",
    });
  }

  for (const sec of secRows ?? []) {
    items.push({
      entityType: "homepage_section",
      entityId: String(sec.id),
      label: "Homepage Section",
      slugOrKey: String(sec.section_key),
      titleEn: String(sec.title_en ?? sec.section_key),
      descriptionEn: sec.subtitle_en ? String(sec.subtitle_en) : null,
      titleTe: sec.title_te ? String(sec.title_te) : null,
      descriptionTe: sec.subtitle_te ? String(sec.subtitle_te) : null,
      seoTitleTe: null,
      seoDescriptionTe: null,
      isAiDraft: false,
      isApproved: Boolean(sec.title_te),
      statusLabel: sec.title_te ? "approved" : "missing",
    });
  }

  for (const pg of pageRows ?? []) {
    const trs = (pg.page_translations ?? []) as Array<{
      locale: string;
      title: string;
      seo_title: string | null;
      seo_description: string | null;
      is_approved: boolean;
    }>;
    const en = trs.find((t) => t.locale === "en");
    const te = trs.find((t) => t.locale === "te");
    items.push({
      entityType: "page",
      entityId: String(pg.id),
      label: "Page",
      slugOrKey: String(pg.slug),
      titleEn: en?.title ?? String(pg.slug),
      descriptionEn: null,
      titleTe: te?.title ?? null,
      descriptionTe: null,
      seoTitleTe: te?.seo_title ?? null,
      seoDescriptionTe: te?.seo_description ?? null,
      isAiDraft: false,
      isApproved: Boolean(te?.title && te.is_approved),
      statusLabel: !te?.title ? "missing" : !te.is_approved ? "unapproved" : "approved",
    });
  }

  return items;
}

export async function repoListMetalRatesHistory(limit = 50) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("metal_rates")
    .select("id, metal_type, rate_inr, unit, recorded_at, notes, profiles(full_name)")
    .order("recorded_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    metalType: row.metal_type as MetalRateType,
    rateInr: Number(row.rate_inr),
    unit: String(row.unit),
    recordedAt: String(row.recorded_at),
    notes: row.notes ? String(row.notes) : null,
    updatedByName:
      row.profiles && typeof row.profiles === "object" && "full_name" in row.profiles
        ? String((row.profiles as { full_name?: string }).full_name ?? "Owner")
        : "System",
  }));
}

export async function repoListReviewsAdmin(): Promise<AdminReviewItem[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("reviews")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    customerName: String(row.customer_name ?? ""),
    rating: Number(row.rating),
    reviewTextEn: String(row.review_text_en),
    reviewTextTe: row.review_text_te ? String(row.review_text_te) : null,
    source: String(row.source),
    permissionVerified: Boolean(row.permission_verified),
    isApproved: Boolean(row.is_approved),
    reviewedAt: row.reviewed_at ? String(row.reviewed_at) : null,
    displayOrder: Number(row.display_order),
    createdAt: String(row.created_at),
  }));
}

export async function repoListImportJobs(
  sourceType?: "csv_excel" | "authorized_external",
): Promise<AdminImportJobItem[]> {
  const admin = createSupabaseAdminClient();
  let query = admin
    .from("import_jobs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (sourceType) {
    query = query.eq("source_type", sourceType);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    sourceType: row.source_type as "csv_excel" | "authorized_external",
    sourceIdentifier: String(row.source_identifier),
    status: String(row.status),
    totalRows: Number(row.total_rows),
    importedDrafts: Number(row.imported_drafts),
    skippedDuplicates: Number(row.skipped_duplicates),
    failedRows: Number(row.failed_rows),
    reportJson: (row.report_json as Record<string, unknown>) ?? {},
    createdAt: String(row.created_at),
    completedAt: row.completed_at ? String(row.completed_at) : null,
  }));
}

export async function repoGetSeoAudit(): Promise<AdminSeoAuditSummary> {
  const admin = createSupabaseAdminClient();
  const [{ data: prods }, { data: cats }, { data: media }, { data: redirs }] =
    await Promise.all([
      admin
        .from("products")
        .select("id, slug, is_archived, product_translations(locale, title, seo_title, seo_description)")
        .eq("is_archived", false),
      admin.from("categories").select("id, slug, name_en, seo_title_en, seo_desc_en"),
      admin.from("media_library").select("id, cloudinary_public_id, resource_type, alt_text_en"),
      admin.from("slug_redirects").select("*").order("created_at", { ascending: false }),
    ]);

  const missingProductSeo: AdminSeoAuditSummary["missingProductSeo"] = [];
  for (const p of prods ?? []) {
    const trs = (p.product_translations ?? []) as Array<{
      locale: string;
      title: string;
      seo_title: string | null;
      seo_description: string | null;
    }>;
    const en = trs.find((t) => t.locale === "en");
    if (!en?.seo_title || !en?.seo_description) {
      missingProductSeo.push({
        id: String(p.id),
        slug: String(p.slug),
        title: en?.title ?? String(p.slug),
        issue: !en?.seo_title && !en?.seo_description
          ? "Missing SEO Title & Description"
          : !en?.seo_title
            ? "Missing SEO Title"
            : "Missing SEO Description",
      });
    }
  }

  const missingCategorySeo: AdminSeoAuditSummary["missingCategorySeo"] = [];
  for (const c of cats ?? []) {
    if (!c.seo_title_en || !c.seo_desc_en) {
      missingCategorySeo.push({
        id: String(c.id),
        slug: String(c.slug),
        name: String(c.name_en),
        issue: !c.seo_title_en ? "Missing EN SEO Title" : "Missing EN SEO Description",
      });
    }
  }

  const missingMediaAlt = (media ?? [])
    .filter((m) => !m.alt_text_en)
    .map((m) => ({
      id: String(m.id),
      publicId: String(m.cloudinary_public_id),
      resourceType: m.resource_type as MediaResourceType,
    }));

  const redirects = (redirs ?? []).map((r) => ({
    id: String(r.id),
    entityType: r.entity_type as "product" | "category" | "collection",
    oldSlug: String(r.old_slug),
    newSlug: String(r.new_slug),
    createdAt: String(r.created_at),
  }));

  return { missingProductSeo, missingCategorySeo, missingMediaAlt, redirects };
}

export async function repoGetSiteSettingsAdmin(): Promise<AdminSiteSettingsFull | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("site_settings")
    .select("*, media_library:logo_media_id(secure_url)")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    businessNameEn: String(data.business_name_en),
    businessNameTe: data.business_name_te ? String(data.business_name_te) : null,
    logoMediaId: data.logo_media_id ? String(data.logo_media_id) : null,
    logoUrl:
      data.media_library && typeof data.media_library === "object" && "secure_url" in data.media_library
        ? String((data.media_library as { secure_url?: string }).secure_url ?? "")
        : null,
    whatsappNumber: String(data.whatsapp_number),
    phoneDisplay: data.phone_display ? String(data.phone_display) : null,
    email: data.email ? String(data.email) : null,
    addressEn: data.address_en ? String(data.address_en) : null,
    addressTe: data.address_te ? String(data.address_te) : null,
    businessHoursEn: data.business_hours_en ? String(data.business_hours_en) : null,
    businessHoursTe: data.business_hours_te ? String(data.business_hours_te) : null,
    googleMapsEmbedUrl: data.google_maps_embed_url ? String(data.google_maps_embed_url) : null,
    googleMapsLink: data.google_maps_link ? String(data.google_maps_link) : null,
    googleBusinessProfileUrl: data.google_business_profile_url
      ? String(data.google_business_profile_url)
      : null,
    socialLinksJson: (data.social_links_json as Record<string, string>) ?? {},
    floatingWhatsappEnabled: Boolean(data.floating_whatsapp_enabled),
    metalRateBarEnabled: Boolean(data.metal_rate_bar_enabled),
  };
}

export async function repoListAuditLogs(limit = 150): Promise<AdminAuditLogEntry[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("audit_logs")
    .select("id, actor_id, action, entity_type, entity_id, metadata_json, created_at, profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    actorId: row.actor_id ? String(row.actor_id) : null,
    actorName:
      row.profiles && typeof row.profiles === "object" && "full_name" in row.profiles
        ? String((row.profiles as { full_name?: string }).full_name ?? "Owner")
        : "Owner",
    action: String(row.action),
    entityType: String(row.entity_type),
    entityId: row.entity_id ? String(row.entity_id) : null,
    metadataJson: (row.metadata_json as Record<string, unknown>) ?? {},
    createdAt: String(row.created_at),
  }));
}

export async function repoGetBackupTableCounts() {
  const admin = createSupabaseAdminClient();
  const tables = [
    "products",
    "product_translations",
    "product_media",
    "categories",
    "collections",
    "materials",
    "media_library",
    "metal_rates",
    "homepage_sections",
    "pages",
    "navigation_items",
    "reviews",
    "audit_logs",
    "import_jobs",
    "slug_redirects",
  ] as const;

  const entries = await Promise.all(
    tables.map(async (table) => {
      const { count } = await admin.from(table).select("*", { count: "exact", head: true });
      return { table, count: count ?? 0 };
    }),
  );

  return entries;
}
