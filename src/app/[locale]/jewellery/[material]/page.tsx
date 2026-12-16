import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CatalogueExplorer } from "@/components/products/CatalogueExplorer";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLocalizedValue } from "@/features/catalogue/query";
import { parseCatalogueSearchParams } from "@/features/catalogue/search-params";
import { getPublicRobotsMeta } from "@/lib/seo";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import { getMaterialBySlug } from "@/server/services/catalogue-service";
import { loadCatalogueListingData } from "@/server/services/listing-loader";
import type { AppLocale } from "@/types/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; material: string }>;
}): Promise<Metadata> {
  const { locale, material: slug } = await params;
  const mat = await getMaterialBySlug(slug);
  if (!mat) return {};

  const title = getLocalizedValue(mat.name, locale as AppLocale).value;
  const description = getLocalizedValue(mat.description, locale as AppLocale).value;
  return {
    title,
    description,
    robots: getPublicRobotsMeta(),
    alternates: {
      canonical: `/${locale}/jewellery/${slug}`,
      languages: {
        en: `/en/jewellery/${slug}`,
        te: `/te/jewellery/${slug}`,
        "x-default": `/en/jewellery/${slug}`,
      },
    },
  };
}

export default async function MaterialListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; material: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, material: slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const mat = await getMaterialBySlug(slug);
  if (!mat) {
    notFound();
  }

  const parsedSearch = parseCatalogueSearchParams(await searchParams);
  const { initialResult, facets } = await loadCatalogueListingData({
    locale: typedLocale,
    searchParams: parsedSearch,
    lockedMaterial: mat.slug,
  });
  const matName = getLocalizedValue(mat.name, typedLocale).value;

  return (
    <main>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: typedLocale === "te" ? "హోమ్" : "Home", path: `/${typedLocale}` },
          { name: matName, path: `/${typedLocale}/jewellery/${mat.slug}` },
        ])}
      />
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {matName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FAF7F0]/80 sm:text-base">
            {getLocalizedValue(mat.description, typedLocale).value}
          </p>
        </div>
      </div>

      <CatalogueExplorer
        key={`${mat.slug}:${JSON.stringify(parsedSearch)}`}
        locale={typedLocale}
        initialSearchParams={parsedSearch}
        initialResult={initialResult}
        facets={facets}
        lockedMaterial={mat.slug}
      />
    </main>
  );
}
