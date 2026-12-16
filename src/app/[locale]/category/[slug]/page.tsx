import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CatalogueExplorer } from "@/components/products/CatalogueExplorer";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLocalizedValue } from "@/features/catalogue/query";
import { parseCatalogueSearchParams } from "@/features/catalogue/search-params";
import { getPublicRobotsMeta } from "@/lib/seo";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import { getCategoryBySlug } from "@/server/services/catalogue-service";
import { loadCatalogueListingData } from "@/server/services/listing-loader";
import type { AppLocale } from "@/types/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return {};

  const title = getLocalizedValue(cat.name, locale as AppLocale).value;
  const description = getLocalizedValue(cat.description, locale as AppLocale).value;
  return {
    title,
    description,
    robots: getPublicRobotsMeta(),
    alternates: {
      canonical: `/${locale}/category/${slug}`,
      languages: {
        en: `/en/category/${slug}`,
        te: `/te/category/${slug}`,
        "x-default": `/en/category/${slug}`,
      },
    },
  };
}

export default async function CategoryListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const cat = await getCategoryBySlug(slug);
  if (!cat) {
    notFound();
  }

  const parsedSearch = parseCatalogueSearchParams(await searchParams);
  const { initialResult, facets } = await loadCatalogueListingData({
    locale: typedLocale,
    searchParams: parsedSearch,
    lockedCategory: cat.slug,
  });
  const catName = getLocalizedValue(cat.name, typedLocale).value;

  return (
    <main>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: typedLocale === "te" ? "హోమ్" : "Home", path: `/${typedLocale}` },
          { name: catName, path: `/${typedLocale}/category/${cat.slug}` },
        ])}
      />
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {catName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FAF7F0]/80 sm:text-base">
            {getLocalizedValue(cat.description, typedLocale).value}
          </p>
        </div>
      </div>

      <CatalogueExplorer
        key={`${cat.slug}:${JSON.stringify(parsedSearch)}`}
        locale={typedLocale}
        initialSearchParams={parsedSearch}
        initialResult={initialResult}
        facets={facets}
        lockedCategory={cat.slug}
      />
    </main>
  );
}
