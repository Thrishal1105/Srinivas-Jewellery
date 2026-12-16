import "server-only";
import type { ParsedCatalogueSearchParams } from "@/features/catalogue/search-params";
import {
  DEFAULT_CATALOGUE_PAGE_SIZE,
  getCatalogueFilterFacets,
  queryCatalogueService,
} from "@/server/services/catalogue-service";
import type { AvailabilityStatus, CatalogueSortOption } from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

export async function loadCatalogueListingData(params: {
  locale: AppLocale;
  searchParams: ParsedCatalogueSearchParams;
  lockedMaterial?: string;
  lockedCategory?: string;
  lockedCollection?: string;
}) {
  const { locale, searchParams, lockedMaterial, lockedCategory, lockedCollection } =
    params;

  const weightMin =
    searchParams.weightMin !== "" && !Number.isNaN(Number(searchParams.weightMin))
      ? Number(searchParams.weightMin)
      : undefined;
  const weightMax =
    searchParams.weightMax !== "" && !Number.isNaN(Number(searchParams.weightMax))
      ? Number(searchParams.weightMax)
      : undefined;

  const [initialResult, facets] = await Promise.all([
    queryCatalogueService({
      locale,
      q: searchParams.q || undefined,
      material: lockedMaterial ?? (searchParams.material || undefined),
      category: lockedCategory ?? (searchParams.category || undefined),
      collection: lockedCollection ?? (searchParams.collection || undefined),
      purity: searchParams.purity || undefined,
      weightMin,
      weightMax,
      occasion: searchParams.occasion || undefined,
      availability: (searchParams.availability || undefined) as
        | AvailabilityStatus
        | undefined,
      sort: searchParams.sort as CatalogueSortOption,
      page: 1,
      limit: DEFAULT_CATALOGUE_PAGE_SIZE,
    }),
    getCatalogueFilterFacets(),
  ]);

  return { initialResult, facets };
}
