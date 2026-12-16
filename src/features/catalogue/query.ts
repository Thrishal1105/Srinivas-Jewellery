import type {
  AvailabilityStatus,
  CatalogueQueryParams,
  CatalogueSortOption,
  LocalizedText,
  OccasionSlug,
  ProductItem,
} from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";
import {
  CATEGORIES,
  COLLECTIONS,
  MATERIALS,
  SAMPLE_PRODUCTS,
} from "./sample-data";

export const DEFAULT_CATALOGUE_PAGE_SIZE = 24;
export const DEFAULT_PHASE2_PAGE_SIZE = DEFAULT_CATALOGUE_PAGE_SIZE;

export function getLocalizedValue(
  text: LocalizedText,
  locale: AppLocale,
): { value: string; isFallback: boolean } {
  if (locale === "te") {
    if (text.te && text.te.trim().length > 0) {
      return { value: text.te, isFallback: false };
    }
    return { value: text.en, isFallback: true };
  }
  return { value: text.en, isFallback: false };
}

export function getPublishedProducts(): ProductItem[] {
  return SAMPLE_PRODUCTS.filter(
    (product) => product.status === "published" && !product.isArchived,
  );
}

export function getMaterialBySlug(slug: string) {
  return MATERIALS.find((m) => m.slug === slug);
}

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCollectionBySlug(slug: string) {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function getProductBySlug(slug: string): ProductItem | undefined {
  return getPublishedProducts().find((product) => product.slug === slug);
}

export function getProductsByIds(ids: string[]): {
  found: ProductItem[];
  missingIds: string[];
} {
  const publishedMap = new Map(
    getPublishedProducts().map((product) => [product.id, product]),
  );
  const found: ProductItem[] = [];
  const missingIds: string[] = [];

  for (const id of ids) {
    const match = publishedMap.get(id);
    if (match) {
      found.push(match);
    } else {
      missingIds.push(id);
    }
  }
  return { found, missingIds };
}

export function getRelatedProducts(
  product: ProductItem,
  limit = 4,
): ProductItem[] {
  const candidates = getPublishedProducts().filter(
    (item) => item.id !== product.id,
  );

  const scored = candidates.map((item) => {
    let score = 0;
    if (item.categorySlug === product.categorySlug) score += 3;
    if (item.materialSlug === product.materialSlug) score += 2;
    if (
      item.collectionSlugs.some((slug) =>
        product.collectionSlugs.includes(slug),
      )
    ) {
      score += 1;
    }
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}

export interface CatalogueQueryResult {
  items: ProductItem[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export function queryCatalogue(
  params: CatalogueQueryParams,
): CatalogueQueryResult {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? DEFAULT_PHASE2_PAGE_SIZE));
  const sort: CatalogueSortOption = params.sort ?? "newest";
  const search = params.q?.trim().toLowerCase() ?? "";

  let filtered = getPublishedProducts().filter((product) => {
    if (params.material && product.materialSlug !== params.material) {
      return false;
    }
    if (params.category && product.categorySlug !== params.category) {
      return false;
    }
    if (
      params.collection &&
      !product.collectionSlugs.includes(params.collection)
    ) {
      return false;
    }
    if (
      params.purity &&
      (product.purityCode ?? "").toLowerCase() !== params.purity.toLowerCase()
    ) {
      return false;
    }
    if (
      typeof params.weightMin === "number" &&
      !Number.isNaN(params.weightMin) &&
      (product.weightGrams === null || product.weightGrams < params.weightMin)
    ) {
      return false;
    }
    if (
      typeof params.weightMax === "number" &&
      !Number.isNaN(params.weightMax) &&
      (product.weightGrams === null || product.weightGrams > params.weightMax)
    ) {
      return false;
    }
    if (params.occasion && product.occasion !== params.occasion) {
      return false;
    }
    if (params.availability && product.availabilityStatus !== params.availability) {
      return false;
    }
    if (search.length > 0) {
      const material = getMaterialBySlug(product.materialSlug);
      const category = getCategoryBySlug(product.categorySlug);
      const haystack = [
        product.sku,
        product.title.en,
        product.title.te ?? "",
        product.description.en,
        product.description.te ?? "",
        material?.name.en ?? "",
        material?.name.te ?? "",
        category?.name.en ?? "",
        category?.name.te ?? "",
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(search)) {
        return false;
      }
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sort === "featured") {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      const dateCmp = b.publishedAt.localeCompare(a.publishedAt);
      return dateCmp !== 0 ? dateCmp : b.id.localeCompare(a.id);
    }
    if (sort === "name_asc") {
      const nameA = getLocalizedValue(a.title, params.locale).value;
      const nameB = getLocalizedValue(b.title, params.locale).value;
      const cmp = nameA.localeCompare(nameB, params.locale);
      return cmp !== 0 ? cmp : a.id.localeCompare(b.id);
    }
    // newest default with stable tie-breaker
    const dateCmp = b.publishedAt.localeCompare(a.publishedAt);
    return dateCmp !== 0 ? dateCmp : b.id.localeCompare(a.id);
  });

  const total = filtered.length;
  const start = (page - 1) * limit;
  const end = start + limit;
  const items = filtered.slice(start, end);

  return {
    items,
    total,
    page,
    limit,
    hasMore: end < total,
  };
}

export function getFilterOptions() {
  const purities = Array.from(
    new Set(
      getPublishedProducts()
        .map((p) => p.purityCode)
        .filter((v): v is string => Boolean(v)),
    ),
  );
  const occasions: OccasionSlug[] = [
    "bridal",
    "traditional",
    "festive",
    "daily_wear",
    "modern",
    "gifting",
  ];
  const availabilities: AvailabilityStatus[] = [
    "in_stock",
    "made_to_order",
    "out_of_stock",
  ];

  return {
    materials: MATERIALS,
    categories: CATEGORIES,
    collections: COLLECTIONS,
    purities,
    occasions,
    availabilities,
  };
}
