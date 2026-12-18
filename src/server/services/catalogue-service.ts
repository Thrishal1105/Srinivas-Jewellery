import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { getAdminSessionContext } from "@/lib/auth/guard";
import {
  shouldUseDevFixtures,
  withDevFixtureFallback,
} from "@/lib/supabase/config";
import {
  CATEGORIES,
  COLLECTIONS,
  MATERIALS,
  SAMPLE_PRODUCTS,
} from "@/features/catalogue/sample-data";
import {
  getCategoryBySlug as getSampleCategoryBySlug,
  getCollectionBySlug as getSampleCollectionBySlug,
  getFilterOptions as getSampleFilterOptions,
  getMaterialBySlug as getSampleMaterialBySlug,
  getProductBySlug as getSampleProductBySlug,
  getProductsByIds as getSampleProductsByIds,
  getPublishedProducts as getSamplePublishedProducts,
  getRelatedProducts as getSampleRelatedProducts,
  queryCatalogue as querySampleCatalogue,
  type CatalogueQueryResult,
} from "@/features/catalogue/query";
import { CACHE_TAGS } from "@/server/cache";
import {
  dbGetAllPublishedSlugs,
  dbGetCategories,
  dbGetCollections,
  dbGetFilterFacets,
  dbGetMaterials,
  dbGetProductBySlug,
  dbGetProductsByIds,
  dbGetSlugRedirect,
  dbQueryCatalogue,
} from "@/server/repositories/catalogue-repository";
import type {
  AvailabilityStatus,
  CatalogueQueryParams,
  CategoryItem,
  CollectionItem,
  MaterialItem,
  ProductItem,
} from "@/types/catalogue";

export const DEFAULT_CATALOGUE_PAGE_SIZE = 24;
const AVAILABILITY_FACETS: readonly AvailabilityStatus[] = [
  "in_stock",
  "out_of_stock",
  "made_to_order",
];

const getCachedMaterials = unstable_cache(
  async () => dbGetMaterials(),
  ["catalogue:materials"],
  { tags: [CACHE_TAGS.materials, CACHE_TAGS.catalogue], revalidate: 300 },
);

const getCachedCategories = unstable_cache(
  async () => dbGetCategories(),
  ["catalogue:categories"],
  { tags: [CACHE_TAGS.categories, CACHE_TAGS.catalogue], revalidate: 300 },
);

const getCachedCollections = unstable_cache(
  async () => dbGetCollections(),
  ["catalogue:collections"],
  { tags: [CACHE_TAGS.collections, CACHE_TAGS.catalogue], revalidate: 300 },
);

const getCachedFacets = unstable_cache(
  async () => dbGetFilterFacets(),
  ["catalogue:facets"],
  { tags: [CACHE_TAGS.catalogue], revalidate: 120 },
);

const getCachedPublishedSlugs = unstable_cache(
  async () => dbGetAllPublishedSlugs(),
  ["catalogue:published-slugs"],
  { tags: [CACHE_TAGS.catalogue], revalidate: 300 },
);

function getCachedProductBySlug(slug: string) {
  return unstable_cache(
    async () => dbGetProductBySlug(slug, { allowUnpublished: false }),
    [`catalogue:product:${slug}`],
    {
      tags: [CACHE_TAGS.catalogue, CACHE_TAGS.product(slug)],
      revalidate: 300,
    },
  )();
}

export async function listMaterials(): Promise<MaterialItem[]> {
  return withDevFixtureFallback(() => getCachedMaterials(), () => MATERIALS);
}

export async function listCategories(): Promise<CategoryItem[]> {
  return withDevFixtureFallback(() => getCachedCategories(), () => CATEGORIES);
}

export async function listCollections(): Promise<CollectionItem[]> {
  return withDevFixtureFallback(() => getCachedCollections(), () => COLLECTIONS);
}

export async function getMaterialBySlug(
  slug: string,
): Promise<MaterialItem | undefined> {
  return withDevFixtureFallback(
    async () => (await listMaterials()).find((m) => m.slug === slug),
    () => getSampleMaterialBySlug(slug),
  );
}

export async function getCategoryBySlug(
  slug: string,
): Promise<CategoryItem | undefined> {
  return withDevFixtureFallback(
    async () => (await listCategories()).find((c) => c.slug === slug),
    () => getSampleCategoryBySlug(slug),
  );
}

export async function getCollectionBySlug(
  slug: string,
): Promise<CollectionItem | undefined> {
  return withDevFixtureFallback(
    async () => (await listCollections()).find((c) => c.slug === slug),
    () => getSampleCollectionBySlug(slug),
  );
}

export async function getCatalogueFilterFacets(): Promise<{
  materials: MaterialItem[];
  categories: CategoryItem[];
  collections: CollectionItem[];
  purities: string[];
  occasions: string[];
  availabilities: readonly AvailabilityStatus[];
}> {
  return withDevFixtureFallback(
    async () => {
      const [materials, categories, collections, facets] = await Promise.all([
        listMaterials(),
        listCategories(),
        listCollections(),
        getCachedFacets(),
      ]);
      return {
        materials,
        categories,
        collections,
        purities: facets.purities,
        occasions: facets.occasions,
        availabilities: AVAILABILITY_FACETS,
      };
    },
    () => {
      const sample = getSampleFilterOptions();
      return {
        materials: MATERIALS,
        categories: CATEGORIES,
        collections: COLLECTIONS,
        purities: sample.purities,
        occasions: sample.occasions,
        availabilities: AVAILABILITY_FACETS,
      };
    },
  );
}

export async function queryCatalogueService(
  params: CatalogueQueryParams,
): Promise<CatalogueQueryResult> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? DEFAULT_CATALOGUE_PAGE_SIZE));
  const normalizedQuery = params.q?.trim().slice(0, 120) || undefined;
  const normalizedKey = JSON.stringify({
    locale: params.locale ?? "en",
    q: normalizedQuery ?? null,
    material: params.material || null,
    category: params.category || null,
    collection: params.collection || null,
    purity: params.purity || null,
    weightMin: params.weightMin ?? null,
    weightMax: params.weightMax ?? null,
    occasion: params.occasion || null,
    availability: params.availability || null,
    sort: params.sort ?? "newest",
    page,
    limit,
  });

  return withDevFixtureFallback(
    async () =>
      unstable_cache(
        async () => {
          const { items, total } = await dbQueryCatalogue({
            ...params,
            q: normalizedQuery,
            page,
            limit,
          });
          return {
            items,
            total,
            page,
            limit,
            hasMore: page * limit < total,
          };
        },
        [`catalogue:query:${normalizedKey}`],
        { tags: [CACHE_TAGS.catalogue], revalidate: 120 },
      )(),
    () => querySampleCatalogue({ ...params, page, limit }),
  );
}

export async function getProductsByIdsService(ids: string[]): Promise<{
  found: ProductItem[];
  missingIds: string[];
}> {
  if (ids.length === 0) {
    return { found: [], missingIds: [] };
  }

  return withDevFixtureFallback(
    async () => {
      const rows = await dbGetProductsByIds(ids);
      const byId = new Map(rows.map((r) => [r.id, r]));
      const found: ProductItem[] = [];
      const missingIds: string[] = [];

      for (const id of ids) {
        const hit = byId.get(id);
        if (hit) found.push(hit);
        else missingIds.push(id);
      }
      return { found, missingIds };
    },
    () => getSampleProductsByIds(ids),
  );
}

export type ProductDetailResolution =
  | { kind: "found"; product: ProductItem; isPreview: boolean }
  | { kind: "redirect"; newSlug: string }
  | { kind: "not_found" };

const resolvePublicProductMemo = cache(
  async (slug: string): Promise<ProductDetailResolution> => {
    const product = await getCachedProductBySlug(slug);
    if (product) {
      return { kind: "found", product, isPreview: false };
    }
    const redirectSlug = await dbGetSlugRedirect("product", slug);
    if (redirectSlug) {
      return { kind: "redirect", newSlug: redirectSlug };
    }
    return { kind: "not_found" };
  },
);

export async function resolveProductDetailService(
  slug: string,
  options?: { preview?: boolean },
): Promise<ProductDetailResolution> {
  if (options?.preview) {
    await connection();
    const ctx = await getAdminSessionContext();
    if (!ctx || !ctx.isOwner || ctx.aal !== "aal2") {
      return { kind: "not_found" };
    }

    return withDevFixtureFallback(
      async () => {
        const previewProduct = await dbGetProductBySlug(slug, {
          allowUnpublished: true,
        });
        return previewProduct
          ? { kind: "found", product: previewProduct, isPreview: true }
          : { kind: "not_found" };
      },
      () => {
        const sample = SAMPLE_PRODUCTS.find((p) => p.slug === slug);
        return sample
          ? { kind: "found", product: sample, isPreview: true }
          : { kind: "not_found" };
      },
    );
  }

  return withDevFixtureFallback<ProductDetailResolution>(
    () => resolvePublicProductMemo(slug),
    () => {
      const product = getSampleProductBySlug(slug);
      return product
        ? { kind: "found", product, isPreview: false }
        : { kind: "not_found" };
    },
  );
}

export async function getRelatedProductsService(
  product: ProductItem,
  limit = 4,
): Promise<ProductItem[]> {
  if (shouldUseDevFixtures()) {
    return getSampleRelatedProducts(product, limit);
  }

  return withDevFixtureFallback(
    () =>
      unstable_cache(
        async () => {
          const { items } = await dbQueryCatalogue({
            locale: "en",
            category: product.categorySlug,
            limit: limit + 2,
            page: 1,
            sort: "featured",
          });
          const filtered = items.filter((p) => p.id !== product.id);
          if (filtered.length >= limit) {
            return filtered.slice(0, limit);
          }

          const fallback = await dbQueryCatalogue({
            locale: "en",
            material: product.materialSlug,
            limit: limit + 2,
            page: 1,
            sort: "newest",
          });
          const seen = new Set(filtered.map((f) => f.id));
          seen.add(product.id);
          for (const cand of fallback.items) {
            if (!seen.has(cand.id)) {
              filtered.push(cand);
              seen.add(cand.id);
            }
            if (filtered.length >= limit) break;
          }
          return filtered.slice(0, limit);
        },
        [`catalogue:related:${product.id}:${product.categorySlug}:${product.materialSlug}:${limit}`],
        {
          tags: [CACHE_TAGS.catalogue, CACHE_TAGS.product(product.slug)],
          revalidate: 300,
        },
      )(),
    () => getSampleRelatedProducts(product, limit),
  );
}

export async function listPublishedSlugsForSitemapService(): Promise<
  Array<{ slug: string; updatedAt: string; hasApprovedTe: boolean }>
> {
  return withDevFixtureFallback(
    () => getCachedPublishedSlugs(),
    () =>
      getSamplePublishedProducts().map((p) => ({
        slug: p.slug,
        updatedAt: p.publishedAt,
        hasApprovedTe:
          p.isTranslationApproved && Boolean(p.title.te && p.title.te.trim()),
      })),
  );
}
