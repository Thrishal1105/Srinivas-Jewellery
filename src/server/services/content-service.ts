import "server-only";
import { unstable_cache } from "next/cache";
import { withDevFixtureFallback } from "@/lib/supabase/config";
import {
  SAMPLE_METAL_RATES,
  SAMPLE_REVIEWS,
  SITE_SETTINGS,
} from "@/features/catalogue/sample-data";
import { CACHE_TAGS } from "@/server/cache";
import {
  dbGetApprovedReviews,
  dbGetHomepageSections,
  dbGetLatestMetalRates,
  dbGetPageIntroBySlug,
  dbGetSiteSettings,
} from "@/server/repositories/content-repository";
import {
  listCategories,
  listCollections,
  listMaterials,
} from "@/server/services/catalogue-service";
import type {
  CategoryItem,
  CollectionItem,
  MaterialItem,
  MetalRateEntry,
  ReviewItem,
  SiteSettings,
} from "@/types/catalogue";
import type { DbHomepageSectionRow } from "@/lib/supabase/types";

const getCachedSiteSettings = unstable_cache(
  async () => dbGetSiteSettings(),
  ["content:site-settings"],
  { tags: [CACHE_TAGS.siteSettings], revalidate: 300 },
);

const getCachedMetalRates = unstable_cache(
  async () => dbGetLatestMetalRates(),
  ["content:metal-rates"],
  { tags: [CACHE_TAGS.metalRates], revalidate: 120 },
);

const getCachedHomepageSections = unstable_cache(
  async () => dbGetHomepageSections(),
  ["content:homepage-sections"],
  { tags: [CACHE_TAGS.homepage], revalidate: 300 },
);

const getCachedReviews = unstable_cache(
  async () => dbGetApprovedReviews(),
  ["content:reviews"],
  { tags: [CACHE_TAGS.reviews], revalidate: 300 },
);

export async function getSiteSettingsService(): Promise<SiteSettings> {
  return withDevFixtureFallback(
    async () => (await getCachedSiteSettings()) ?? SITE_SETTINGS,
    () => SITE_SETTINGS,
  );
}

export async function getLatestMetalRatesService(): Promise<MetalRateEntry[]> {
  return withDevFixtureFallback(
    () => getCachedMetalRates(),
    () => SAMPLE_METAL_RATES,
  );
}

export async function getHomepageSectionsService(): Promise<
  DbHomepageSectionRow[]
> {
  return withDevFixtureFallback(
    () => getCachedHomepageSections(),
    () => [],
  );
}

export async function getApprovedReviewsService(): Promise<ReviewItem[]> {
  return withDevFixtureFallback(
    () => getCachedReviews(),
    () => SAMPLE_REVIEWS,
  );
}

export async function getNavigationDataService(): Promise<{
  materials: MaterialItem[];
  categories: CategoryItem[];
  collections: CollectionItem[];
  siteSettings: SiteSettings;
}> {
  const [materials, categories, collections, siteSettings] = await Promise.all([
    listMaterials(),
    listCategories(),
    listCollections(),
    getSiteSettingsService(),
  ]);

  return { materials, categories, collections, siteSettings };
}

export async function getPageContentService(slug: string) {
  return withDevFixtureFallback(
    () =>
      unstable_cache(
        async () => dbGetPageIntroBySlug(slug),
        [`content:page:${slug}`],
        { tags: [CACHE_TAGS.pages], revalidate: 300 },
      )(),
    () => null,
  );
}
