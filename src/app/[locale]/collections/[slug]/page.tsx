import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CatalogueExplorer } from "@/components/products/CatalogueExplorer";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLocalizedValue } from "@/features/catalogue/query";
import { parseCatalogueSearchParams } from "@/features/catalogue/search-params";
import { getPublicRobotsMeta } from "@/lib/seo";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import { getCollectionBySlug } from "@/server/services/catalogue-service";
import { loadCatalogueListingData } from "@/server/services/listing-loader";
import type { AppLocale } from "@/types/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const col = await getCollectionBySlug(slug);
  if (!col) return {};

  const title = getLocalizedValue(col.name, locale as AppLocale).value;
  const description = getLocalizedValue(col.description, locale as AppLocale).value;
  return {
    title,
    description,
    robots: getPublicRobotsMeta(),
    alternates: {
      canonical: `/${locale}/collections/${slug}`,
      languages: {
        en: `/en/collections/${slug}`,
        te: `/te/collections/${slug}`,
        "x-default": `/en/collections/${slug}`,
      },
    },
  };
}

export default async function CollectionDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const col = await getCollectionBySlug(slug);
  if (!col) {
    notFound();
  }

  const parsedSearch = parseCatalogueSearchParams(await searchParams);
  const { initialResult, facets } = await loadCatalogueListingData({
    locale: typedLocale,
    searchParams: parsedSearch,
    lockedCollection: col.slug,
  });
  const colName = getLocalizedValue(col.name, typedLocale).value;

  return (
    <main>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: typedLocale === "te" ? "హోమ్" : "Home", path: `/${typedLocale}` },
          { name: colName, path: `/${typedLocale}/collections/${col.slug}` },
        ])}
      />
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {colName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FAF7F0]/80 sm:text-base">
            {getLocalizedValue(col.description, typedLocale).value}
          </p>
        </div>
      </div>

      <CatalogueExplorer
        key={`${col.slug}:${JSON.stringify(parsedSearch)}`}
        locale={typedLocale}
        initialSearchParams={parsedSearch}
        initialResult={initialResult}
        facets={facets}
        lockedCollection={col.slug}
      />
    </main>
  );
}
