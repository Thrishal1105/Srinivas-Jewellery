"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import { trackGaEvent } from "@/lib/analytics/ga4-events";
import {
  DEFAULT_CATALOGUE_PAGE_SIZE,
  getLocalizedValue,
} from "@/lib/i18n/localized";
import type { CatalogueQueryResult } from "@/features/catalogue/query";
import type { ParsedCatalogueSearchParams } from "@/features/catalogue/search-params";
import { Button } from "@/components/ui/button";
import { ProductCard } from "./ProductCard";
import type {
  AvailabilityStatus,
  CategoryItem,
  CollectionItem,
  MaterialItem,
  ProductItem,
} from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

export interface CatalogueFacetsProp {
  materials: MaterialItem[];
  categories: CategoryItem[];
  collections: CollectionItem[];
  purities: string[];
  occasions: string[];
  availabilities: readonly AvailabilityStatus[];
}

interface CatalogueExplorerProps {
  locale: AppLocale;
  initialSearchParams: ParsedCatalogueSearchParams;
  initialResult: CatalogueQueryResult;
  facets: CatalogueFacetsProp;
  lockedMaterial?: string;
  lockedCategory?: string;
  lockedCollection?: string;
  showSearchBar?: boolean;
}

export function CatalogueExplorer({
  locale,
  initialSearchParams,
  initialResult,
  facets,
  lockedMaterial,
  lockedCategory,
  lockedCollection,
  showSearchBar = true,
}: CatalogueExplorerProps) {
  const tCat = useTranslations("catalogue");
  const tAvail = useTranslations("availability");
  const tOcc = useTranslations("occasions");
  const router = useRouter();
  const pathname = usePathname();

  const currentQuery = initialSearchParams.q;
  const currentMaterial = lockedMaterial ?? initialSearchParams.material;
  const currentCategory = lockedCategory ?? initialSearchParams.category;
  const currentCollection = lockedCollection ?? initialSearchParams.collection;
  const currentPurity = initialSearchParams.purity;
  const currentWeightMin = initialSearchParams.weightMin;
  const currentWeightMax = initialSearchParams.weightMax;
  const currentOccasion = initialSearchParams.occasion;
  const currentAvailability = initialSearchParams.availability;
  const currentSort = initialSearchParams.sort;

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<ProductItem[]>(initialResult.items);
  const [total, setTotal] = useState(initialResult.total);
  const [hasMore, setHasMore] = useState(initialResult.hasMore);
  const [page, setPage] = useState(initialResult.page);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (currentQuery.trim()) {
      trackGaEvent("search", {
        search_term: currentQuery.trim(),
        results_count: initialResult.total,
        locale,
      });
    } else if (lockedCategory || currentCategory) {
      trackGaEvent("view_category", {
        category_slug: lockedCategory || currentCategory,
        material_slug: lockedMaterial || currentMaterial || undefined,
        locale,
      });
    } else if (lockedCollection || currentCollection) {
      trackGaEvent("view_collection", {
        collection_slug: lockedCollection || currentCollection,
        locale,
      });
    }
  }, [
    currentQuery,
    initialResult.total,
    lockedCategory,
    currentCategory,
    lockedMaterial,
    currentMaterial,
    lockedCollection,
    currentCollection,
    locale,
  ]);

  const buildQueryString = (updates: Record<string, string>) => {
    const next = new URLSearchParams();
    const merged: Record<string, string> = {
      q: currentQuery,
      material: lockedMaterial ? "" : currentMaterial,
      category: lockedCategory ? "" : currentCategory,
      collection: lockedCollection ? "" : currentCollection,
      purity: currentPurity,
      weightMin: currentWeightMin,
      weightMax: currentWeightMax,
      occasion: currentOccasion,
      availability: currentAvailability,
      sort: currentSort === "newest" ? "" : currentSort,
      ...updates,
    };
    for (const [key, val] of Object.entries(merged)) {
      if (val && val.trim().length > 0) {
        if (key === "sort" && val === "newest") continue;
        next.set(key, val.trim());
      }
    }
    return next.toString();
  };

  const updateUrlParam = (updates: Record<string, string>) => {
    const qs = buildQueryString(updates);
    router.push(
      `/${locale}${pathname === "/" ? "" : pathname}${qs ? `?${qs}` : ""}`,
      { scroll: false },
    );
  };

  const clearAllFilters = () => {
    if (searchInputRef.current) {
      searchInputRef.current.value = "";
    }
    router.push(`/${locale}${pathname === "/" ? "" : pathname}`, {
      scroll: false,
    });
  };

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setLoadMoreError(false);

    try {
      const nextPage = page + 1;
      const endpoint = currentQuery.trim() ? "/api/search" : "/api/products";
      const sp = new URLSearchParams({
        locale,
        page: String(nextPage),
        limit: String(DEFAULT_CATALOGUE_PAGE_SIZE),
        sort: currentSort,
      });
      if (currentQuery.trim()) sp.set("q", currentQuery.trim());
      if (currentMaterial) sp.set("material", currentMaterial);
      if (currentCategory) sp.set("category", currentCategory);
      if (currentCollection) sp.set("collection", currentCollection);
      if (currentPurity) sp.set("purity", currentPurity);
      if (currentWeightMin) sp.set("weightMin", currentWeightMin);
      if (currentWeightMax) sp.set("weightMax", currentWeightMax);
      if (currentOccasion) sp.set("occasion", currentOccasion);
      if (currentAvailability) sp.set("availability", currentAvailability);

      const res = await fetch(`${endpoint}?${sp.toString()}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        rawItems?: ProductItem[];
        pagination?: { page: number; total: number; hasMore: boolean };
      };

      const nextItems = data.rawItems ?? [];
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const uniqueNew = nextItems.filter((p) => !seen.has(p.id));
        return [...prev, ...uniqueNew];
      });
      setPage(data.pagination?.page ?? nextPage);
      if (typeof data.pagination?.total === "number") {
        setTotal(data.pagination.total);
      }
      setHasMore(Boolean(data.pagination?.hasMore));
    } catch {
      setLoadMoreError(true);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const hasActiveFilters = Boolean(
    currentQuery ||
      (!lockedMaterial && currentMaterial) ||
      (!lockedCategory && currentCategory) ||
      (!lockedCollection && currentCollection) ||
      currentPurity ||
      currentWeightMin ||
      currentWeightMax ||
      currentOccasion ||
      currentAvailability,
  );

  const renderFiltersPanel = () => (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between border-b border-[#E8E1D5] pb-3">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[#141210]">
          <SlidersHorizontal className="h-4 w-4 text-[#7A591E]" aria-hidden="true" />
          {tCat("filtersTitle")}
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-[#722F37] underline underline-offset-4 hover:text-[#141210]"
          >
            {tCat("clearFilters")}
          </button>
        )}
      </div>

      {!lockedMaterial && (
        <div>
          <label
            htmlFor="filter-material"
            className="block text-xs font-semibold tracking-wide text-[#4A433D] uppercase"
          >
            {tCat("filterMaterial")}
          </label>
          <select
            id="filter-material"
            value={currentMaterial}
            onChange={(e) => updateUrlParam({ material: e.target.value })}
            className="mt-1.5 h-10 w-full rounded-md border border-[#E8E1D5] bg-white px-3 text-sm text-[#141210]"
          >
            <option value="">{tCat("allOption")}</option>
            {facets.materials.map((m) => (
              <option key={m.id} value={m.slug}>
                {getLocalizedValue(m.name, locale).value}
              </option>
            ))}
          </select>
        </div>
      )}

      {!lockedCategory && (
        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-semibold tracking-wide text-[#4A433D] uppercase"
          >
            {tCat("filterCategory")}
          </label>
          <select
            id="filter-category"
            value={currentCategory}
            onChange={(e) => updateUrlParam({ category: e.target.value })}
            className="mt-1.5 h-10 w-full rounded-md border border-[#E8E1D5] bg-white px-3 text-sm text-[#141210]"
          >
            <option value="">{tCat("allOption")}</option>
            {facets.categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {getLocalizedValue(c.name, locale).value}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label
          htmlFor="filter-purity"
          className="block text-xs font-semibold tracking-wide text-[#4A433D] uppercase"
        >
          {tCat("filterPurity")}
        </label>
        <select
          id="filter-purity"
          value={currentPurity}
          onChange={(e) => updateUrlParam({ purity: e.target.value })}
          className="mt-1.5 h-10 w-full rounded-md border border-[#E8E1D5] bg-white px-3 text-sm text-[#141210]"
        >
          <option value="">{tCat("allOption")}</option>
          {facets.purities.map((purity) => (
            <option key={purity} value={purity}>
              {purity}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="block text-xs font-semibold tracking-wide text-[#4A433D] uppercase">
          {tCat("filterWeight")}
        </span>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            step="0.5"
            aria-label={tCat("weightMin")}
            placeholder={tCat("weightMin")}
            value={currentWeightMin}
            onChange={(e) => updateUrlParam({ weightMin: e.target.value })}
            className="h-10 w-full rounded-md border border-[#E8E1D5] bg-white px-2.5 text-sm text-[#141210]"
          />
          <input
            type="number"
            min="0"
            step="0.5"
            aria-label={tCat("weightMax")}
            placeholder={tCat("weightMax")}
            value={currentWeightMax}
            onChange={(e) => updateUrlParam({ weightMax: e.target.value })}
            className="h-10 w-full rounded-md border border-[#E8E1D5] bg-white px-2.5 text-sm text-[#141210]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="filter-occasion"
          className="block text-xs font-semibold tracking-wide text-[#4A433D] uppercase"
        >
          {tCat("filterOccasion")}
        </label>
        <select
          id="filter-occasion"
          value={currentOccasion}
          onChange={(e) => updateUrlParam({ occasion: e.target.value })}
          className="mt-1.5 h-10 w-full rounded-md border border-[#E8E1D5] bg-white px-3 text-sm text-[#141210]"
        >
          <option value="">{tCat("allOption")}</option>
          {facets.occasions.map((occ) => (
            <option key={occ} value={occ}>
              {tOcc(occ)}
            </option>
          ))}
        </select>
      </div>

      {!lockedCollection && (
        <div>
          <label
            htmlFor="filter-collection"
            className="block text-xs font-semibold tracking-wide text-[#4A433D] uppercase"
          >
            {tCat("filterCollection")}
          </label>
          <select
            id="filter-collection"
            value={currentCollection}
            onChange={(e) => updateUrlParam({ collection: e.target.value })}
            className="mt-1.5 h-10 w-full rounded-md border border-[#E8E1D5] bg-white px-3 text-sm text-[#141210]"
          >
            <option value="">{tCat("allOption")}</option>
            {facets.collections.map((col) => (
              <option key={col.id} value={col.slug}>
                {getLocalizedValue(col.name, locale).value}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label
          htmlFor="filter-availability"
          className="block text-xs font-semibold tracking-wide text-[#4A433D] uppercase"
        >
          {tCat("filterAvailability")}
        </label>
        <select
          id="filter-availability"
          value={currentAvailability}
          onChange={(e) => updateUrlParam({ availability: e.target.value })}
          className="mt-1.5 h-10 w-full rounded-md border border-[#E8E1D5] bg-white px-3 text-sm text-[#141210]"
        >
          <option value="">{tCat("allOption")}</option>
          {facets.availabilities.map((avail) => (
            <option key={avail} value={avail}>
              {tAvail(avail)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 rounded-lg border border-[#C5A059]/40 bg-white px-4 py-2.5 text-xs text-[#4A433D]">
        {tCat("sampleNotice")}
      </div>

      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#E8E1D5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        {showSearchBar && (
          <form
            method="get"
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const submittedQuery = String(
                formData.get("q") ?? searchInputRef.current?.value ?? "",
              );
              updateUrlParam({ q: submittedQuery });
            }}
            className="flex flex-1 gap-2"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7A591E]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                name="q"
                defaultValue={currentQuery}
                placeholder={tCat("searchEmptyPrompt")}
                aria-label={tCat("searchTitle")}
                data-testid="catalogue-search-input"
                className="h-11 w-full rounded-md border border-[#E8E1D5] bg-[#FAF7F0] pr-3 pl-9 text-sm text-[#141210] focus:border-[#C5A059] focus:outline-none"
              />
            </div>
            <Button type="submit" variant="maroon">
              {tCat("searchTitle")}
            </Button>
          </form>
        )}

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-[#E8E1D5] bg-[#FAF7F0] px-3.5 text-sm font-medium text-[#141210] lg:hidden"
          >
            <Filter className="h-4 w-4 text-[#722F37]" aria-hidden="true" />
            {tCat("openFilters")}
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalogue-sort"
              className="text-xs font-semibold text-[#4A433D]"
            >
              {tCat("sortLabel")}:
            </label>
            <select
              id="catalogue-sort"
              data-testid="catalogue-sort-select"
              value={currentSort}
              onChange={(e) => updateUrlParam({ sort: e.target.value })}
              className="h-11 rounded-md border border-[#E8E1D5] bg-[#FAF7F0] px-3 text-sm text-[#141210]"
            >
              <option value="newest">{tCat("sortNewest")}</option>
              <option value="featured">{tCat("sortFeatured")}</option>
              <option value="name_asc">{tCat("sortNameAsc")}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-xl border border-[#E8E1D5] bg-white p-5">
            {renderFiltersPanel()}
          </div>
        </aside>

        <section className="lg:col-span-9" aria-live="polite">
          {/* Sequential H2 ensures h1 -> h2 -> h3 heading order on mobile when aside is hidden */}
          <h2 className="sr-only">{tCat("catalogueHeading")}</h2>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-[#4A433D]" data-testid="results-count">
              {tCat("showingCount", {
                shown: items.length,
                total,
              })}
            </p>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-[#E8E1D5] bg-white px-6 py-14 text-center">
              <h3 className="font-display text-xl font-semibold text-[#141210]">
                {tCat("noResultsTitle")}
              </h3>
              <p className="mt-2 text-sm text-[#4A433D]">{tCat("noResultsDesc")}</p>
              {hasActiveFilters && (
                <Button onClick={clearAllFilters} className="mt-5">
                  {tCat("clearFilters")}
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {items.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    locale={locale}
                    priorityImage={idx < 4}
                  />
                ))}
                {isLoadingMore &&
                  Array.from({ length: 3 }).map((_, idx) => (
                    <div
                      key={`skeleton-${idx}`}
                      className="aspect-[4/6] animate-pulse rounded-xl border border-[#E8E1D5] bg-white/70"
                    />
                  ))}
              </div>

              {loadMoreError && (
                <p
                  role="alert"
                  className="mt-4 text-center text-xs font-medium text-[#722F37]"
                >
                  Unable to load additional pieces right now. Please try again.
                </p>
              )}

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <Button
                    type="button"
                    size="lg"
                    variant="outlineDark"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    data-testid="load-more-button"
                    className="min-w-48 border-[#C5A059] font-semibold"
                  >
                    {tCat("loadMore")}
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tCat("filtersTitle")}
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col overflow-y-auto bg-[#FAF7F0] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-[#141210]">
                {tCat("filtersTitle")}
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E8E1D5] bg-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderFiltersPanel()}
            <Button
              type="button"
              className="mt-6 w-full"
              onClick={() => setMobileFiltersOpen(false)}
            >
              {tCat("applyFilters")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
