import "server-only";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  AvailabilityStatus,
  CatalogueQueryParams,
  CategoryItem,
  CollectionItem,
  JewelleryMaterialSlug,
  MaterialItem,
  OccasionSlug,
  ProductItem,
  ProductMediaItem,
  ProductSpecification,
} from "@/types/catalogue";

export function escapeIlikePattern(raw: string): string {
  return raw.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

interface RawMediaEmbed {
  id: string;
  secure_url: string;
  resource_type: "image" | "video";
  alt_text_en: string | null;
  alt_text_te: string | null;
}

interface RawProductRow {
  id: string;
  sku: string;
  slug: string;
  occasion: OccasionSlug | null;
  purity_code: string | null;
  weight_grams: number | null;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_bestseller: boolean;
  status: "draft" | "published";
  is_archived: boolean;
  published_at: string | null;
  materials: { slug: JewelleryMaterialSlug } | null;
  categories: { slug: string } | null;
  product_translations: Array<{
    locale: "en" | "te";
    title: string;
    description: string | null;
    seo_title?: string | null;
    seo_description?: string | null;
    is_approved: boolean;
  }>;
  product_media: Array<{
    media_id: string;
    media_role: "image" | "video";
    is_primary: boolean;
    sort_order: number;
    alt_text_override_en: string | null;
    alt_text_override_te: string | null;
    public_media_library: RawMediaEmbed | null;
  }>;
  product_collections?: Array<{
    collections: { slug: string } | null;
  }>;
  product_attributes?: Array<{
    value_text: string | null;
    value_numeric: number | null;
    value_boolean: boolean | null;
    unit: string | null;
    attribute_definitions: {
      key: string;
      label_en: string;
      label_te: string | null;
      unit: string | null;
      display_order: number;
    } | null;
  }>;
}

const CARD_PRODUCT_SELECT = `
  id,
  sku,
  slug,
  occasion,
  purity_code,
  weight_grams,
  availability_status,
  is_featured,
  is_bestseller,
  status,
  is_archived,
  published_at,
  materials!inner ( slug ),
  categories!inner ( slug ),
  product_translations ( locale, title, description, is_approved ),
  product_media (
    media_id,
    media_role,
    is_primary,
    sort_order,
    alt_text_override_en,
    alt_text_override_te,
    public_media_library!product_media_media_id_fkey ( id, secure_url, resource_type, alt_text_en, alt_text_te )
  ),
  product_collections ( collections ( slug ) )
`;

const DETAIL_PRODUCT_SELECT = `
  id,
  sku,
  slug,
  occasion,
  purity_code,
  weight_grams,
  availability_status,
  is_featured,
  is_bestseller,
  status,
  is_archived,
  published_at,
  materials!inner ( slug ),
  categories!inner ( slug ),
  product_translations ( locale, title, description, seo_title, seo_description, is_approved ),
  product_media (
    media_id,
    media_role,
    is_primary,
    sort_order,
    alt_text_override_en,
    alt_text_override_te,
    public_media_library!product_media_media_id_fkey ( id, secure_url, resource_type, alt_text_en, alt_text_te )
  ),
  product_collections ( collections ( slug ) ),
  product_attributes (
    value_text,
    value_numeric,
    value_boolean,
    unit,
    attribute_definitions ( key, label_en, label_te, unit, display_order )
  )
`;

function mapRawProduct(row: RawProductRow): ProductItem {
  const enTr = row.product_translations.find((t) => t.locale === "en");
  const teTr = row.product_translations.find((t) => t.locale === "te");

  const media: ProductMediaItem[] = [...(row.product_media ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((pm) => {
      const m = pm.public_media_library;
      return {
        id: pm.media_id,
        url: m?.secure_url ?? "/images/samples/gold-necklace.svg",
        role: pm.media_role,
        isPrimary: pm.is_primary,
        sortOrder: pm.sort_order,
        alt: {
          en: pm.alt_text_override_en ?? m?.alt_text_en ?? enTr?.title ?? row.sku,
          te: pm.alt_text_override_te ?? m?.alt_text_te ?? teTr?.title ?? null,
        },
      };
    });

  const specifications: ProductSpecification[] = [...(row.product_attributes ?? [])]
    .filter((attr) => attr.attribute_definitions)
    .sort(
      (a, b) =>
        (a.attribute_definitions?.display_order ?? 0) -
        (b.attribute_definitions?.display_order ?? 0),
    )
    .map((attr) => {
      const def = attr.attribute_definitions!;
      let value: string | null = null;
      if (attr.value_text !== null) {
        value = attr.value_text;
      } else if (attr.value_numeric !== null) {
        const u = attr.unit ?? def.unit;
        value = u ? `${attr.value_numeric} ${u}` : String(attr.value_numeric);
      } else if (attr.value_boolean !== null) {
        value = attr.value_boolean ? "Yes" : "No";
      }
      return {
        key: def.key,
        label: { en: def.label_en, te: def.label_te },
        value,
        unit: attr.unit ?? def.unit ?? undefined,
      };
    })
    .filter((spec) => spec.value !== null && spec.value.trim().length > 0);

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    title: {
      en: enTr?.title ?? row.sku,
      te: teTr?.title ?? null,
    },
    description: {
      en: enTr?.description ?? "",
      te: teTr?.description ?? null,
    },
    materialSlug: row.materials?.slug ?? "gold",
    categorySlug: row.categories?.slug ?? "necklaces",
    collectionSlugs: (row.product_collections ?? [])
      .map((c) => c.collections?.slug)
      .filter((s): s is string => Boolean(s)),
    occasion: row.occasion ?? "traditional",
    purityCode: row.purity_code,
    weightGrams: row.weight_grams !== null ? Number(row.weight_grams) : null,
    availabilityStatus: row.availability_status,
    specifications,
    media,
    isFeatured: row.is_featured,
    isBestseller: row.is_bestseller,
    status: row.status,
    isArchived: row.is_archived,
    isTranslationApproved: Boolean(teTr?.is_approved && teTr?.title),
    isSampleData: false,
    publishedAt: row.published_at ?? new Date().toISOString(),
    seoTitle:
      enTr?.seo_title || teTr?.seo_title
        ? { en: enTr?.seo_title ?? enTr?.title ?? "", te: teTr?.seo_title ?? null }
        : undefined,
    seoDescription:
      enTr?.seo_description || teTr?.seo_description
        ? {
            en: enTr?.seo_description ?? enTr?.description ?? "",
            te: teTr?.seo_description ?? null,
          }
        : undefined,
  };
}

export async function dbGetMaterials(): Promise<MaterialItem[]> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("materials")
    .select(
      "id, slug, name_en, name_te, description_en, description_te, display_order, public_media_library:cover_media_id ( secure_url )",
    )
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row: Record<string, unknown>) => {
    const media = row.public_media_library as { secure_url?: string } | null;
    return {
      id: String(row.id),
      slug: row.slug as JewelleryMaterialSlug,
      name: { en: String(row.name_en), te: (row.name_te as string | null) ?? null },
      description: {
        en: (row.description_en as string | null) ?? "",
        te: (row.description_te as string | null) ?? null,
      },
      coverImage: media?.secure_url ?? "/images/samples/gold-necklace.svg",
      displayOrder: Number(row.display_order ?? 0),
    };
  });
}

export async function dbGetCategories(): Promise<CategoryItem[]> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      "id, slug, name_en, name_te, description_en, description_te, display_order, public_media_library:image_media_id ( secure_url )",
    )
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row: Record<string, unknown>) => {
    const media = row.public_media_library as { secure_url?: string } | null;
    return {
      id: String(row.id),
      slug: String(row.slug),
      name: { en: String(row.name_en), te: (row.name_te as string | null) ?? null },
      description: {
        en: (row.description_en as string | null) ?? "",
        te: (row.description_te as string | null) ?? null,
      },
      image: media?.secure_url ?? "/images/samples/gold-necklace.svg",
      displayOrder: Number(row.display_order ?? 0),
    };
  });
}

export async function dbGetCollections(): Promise<CollectionItem[]> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("collections")
    .select(
      "id, slug, name_en, name_te, description_en, description_te, is_featured, display_order, public_media_library:banner_media_id ( secure_url )",
    )
    .eq("status", "published")
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row: Record<string, unknown>) => {
    const media = row.public_media_library as { secure_url?: string } | null;
    return {
      id: String(row.id),
      slug: String(row.slug),
      name: { en: String(row.name_en), te: (row.name_te as string | null) ?? null },
      description: {
        en: (row.description_en as string | null) ?? "",
        te: (row.description_te as string | null) ?? null,
      },
      bannerImage: media?.secure_url ?? "/images/samples/gold-bridal.svg",
      isFeatured: Boolean(row.is_featured),
      displayOrder: Number(row.display_order ?? 0),
    };
  });
}

export async function dbQueryCatalogue(
  params: CatalogueQueryParams,
): Promise<{ items: ProductItem[]; total: number }> {
  const supabase = createSupabasePublicClient();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 24));
  const offset = (page - 1) * limit;

  const useSearchRpc = Boolean(
    params.collection || (params.q && params.q.trim().length > 0) || params.sort === "name_asc",
  );

  if (useSearchRpc) {
    const { data: rpcRows, error: rpcError } = await supabase.rpc(
      "fn_search_published_product_ids",
      {
        p_material_slug: params.material ?? null,
        p_category_slug: params.category ?? null,
        p_collection_slug: params.collection ?? null,
        p_purity: params.purity ?? null,
        p_weight_min:
          typeof params.weightMin === "number" && !Number.isNaN(params.weightMin)
            ? params.weightMin
            : null,
        p_weight_max:
          typeof params.weightMax === "number" && !Number.isNaN(params.weightMax)
            ? params.weightMax
            : null,
        p_occasion: params.occasion ?? null,
        p_availability: params.availability ?? null,
        p_q: params.q?.trim() || null,
        p_locale: params.locale ?? "en",
        p_sort: params.sort ?? "newest",
        p_limit: limit,
        p_offset: offset,
      },
    );

    if (rpcError) throw rpcError;
    const typedRpc = (rpcRows ?? []) as Array<{
      product_id: string;
      total_count: number | string;
    }>;

    if (typedRpc.length === 0) {
      return { items: [], total: 0 };
    }

    const total = Number(typedRpc[0]!.total_count ?? 0);
    const orderedIds = typedRpc.map((r) => r.product_id);

    const { data: cardRows, error: cardError } = await supabase
      .from("products")
      .select(CARD_PRODUCT_SELECT)
      .in("id", orderedIds)
      .eq("status", "published")
      .eq("is_archived", false);

    if (cardError) throw cardError;
    const mappedById = new Map(
      ((cardRows ?? []) as unknown as RawProductRow[])
        .map(mapRawProduct)
        .map((item) => [item.id, item]),
    );

    return {
      items: orderedIds
        .map((id) => mappedById.get(id))
        .filter((item): item is ProductItem => Boolean(item)),
      total,
    };
  }

  let query = supabase
    .from("products")
    .select(CARD_PRODUCT_SELECT, { count: "exact" })
    .eq("status", "published")
    .eq("is_archived", false);

  if (params.material) {
    query = query.eq("materials.slug", params.material);
  }
  if (params.category) {
    query = query.eq("categories.slug", params.category);
  }
  if (params.purity) {
    query = query.ilike("purity_code", escapeIlikePattern(params.purity));
  }
  if (typeof params.weightMin === "number" && !Number.isNaN(params.weightMin)) {
    query = query.gte("weight_grams", params.weightMin);
  }
  if (typeof params.weightMax === "number" && !Number.isNaN(params.weightMax)) {
    query = query.lte("weight_grams", params.weightMax);
  }
  if (params.occasion) {
    query = query.eq("occasion", params.occasion);
  }
  if (params.availability) {
    query = query.eq("availability_status", params.availability);
  }

  if (params.sort === "featured") {
    query = query
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false })
      .order("id", { ascending: false });
  } else {
    query = query
      .order("published_at", { ascending: false })
      .order("id", { ascending: false });
  }

  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;
  if (error) throw error;

  const items = ((data ?? []) as unknown as RawProductRow[]).map(mapRawProduct);
  return {
    items,
    total: count ?? items.length,
  };
}

export async function dbGetProductsByIds(ids: string[]): Promise<ProductItem[]> {
  if (ids.length === 0) return [];
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(CARD_PRODUCT_SELECT)
    .in("id", ids)
    .eq("status", "published")
    .eq("is_archived", false);

  if (error) throw error;
  return ((data ?? []) as unknown as RawProductRow[]).map(mapRawProduct);
}

export async function dbGetProductBySlug(
  slug: string,
  options?: { allowUnpublished?: boolean },
): Promise<ProductItem | null> {
  const client = options?.allowUnpublished
    ? createSupabaseAdminClient()
    : createSupabasePublicClient();

  let query = client
    .from("products")
    .select(DETAIL_PRODUCT_SELECT)
    .eq("slug", slug);

  if (!options?.allowUnpublished) {
    query = query.eq("status", "published").eq("is_archived", false);
  }

  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapRawProduct(data as unknown as RawProductRow);
}

export async function dbGetSlugRedirect(
  entityType: "product" | "category" | "collection",
  oldSlug: string,
): Promise<string | null> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("slug_redirects")
    .select("new_slug")
    .eq("entity_type", entityType)
    .eq("old_slug", oldSlug)
    .maybeSingle();

  if (error) throw error;
  return data?.new_slug ?? null;
}

export async function dbGetAllPublishedSlugs(): Promise<
  Array<{ slug: string; updatedAt: string; hasApprovedTe: boolean }>
> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("slug, updated_at, product_translations ( locale, title, is_approved )")
    .eq("status", "published")
    .eq("is_archived", false)
    .order("published_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row: Record<string, unknown>) => {
    const trs = (row.product_translations as Array<{
      locale: string;
      title: string;
      is_approved: boolean;
    }>) ?? [];
    const te = trs.find((t) => t.locale === "te");
    return {
      slug: String(row.slug),
      updatedAt: String(row.updated_at ?? new Date().toISOString()),
      hasApprovedTe: Boolean(te?.is_approved && te.title?.trim().length > 0),
    };
  });
}

export async function dbGetFilterFacets(): Promise<{
  purities: string[];
  occasions: string[];
}> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("public_products")
    .select("purity_code, occasion")
    .eq("status", "published")
    .eq("is_archived", false);

  if (error) throw error;

  const purities = new Set<string>();
  const occasions = new Set<string>();
  for (const row of data ?? []) {
    if (row.purity_code) purities.add(String(row.purity_code));
    if (row.occasion) occasions.add(String(row.occasion));
  }
  return {
    purities: [...purities].sort(),
    occasions: [...occasions].sort(),
  };
}
