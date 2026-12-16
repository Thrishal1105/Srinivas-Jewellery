import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CatalogueExplorer } from "@/components/products/CatalogueExplorer";
import { parseCatalogueSearchParams } from "@/features/catalogue/search-params";
import { getPublicRobotsMeta } from "@/lib/seo";
import { loadCatalogueListingData } from "@/server/services/listing-loader";
import type { AppLocale } from "@/types/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "catalogue" });
  return {
    title: t("allTitle"),
    description: t("allSubtitle"),
    robots: getPublicRobotsMeta(),
    alternates: {
      canonical: `/${locale}/jewellery`,
      languages: { en: "/en/jewellery", te: "/te/jewellery", "x-default": "/en/jewellery" },
    },
  };
}

export default async function AllJewelleryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "catalogue" });
  const parsedSearch = parseCatalogueSearchParams(await searchParams);
  const { initialResult, facets } = await loadCatalogueListingData({
    locale: typedLocale,
    searchParams: parsedSearch,
  });

  return (
    <main>
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {t("allTitle")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FAF7F0]/80 sm:text-base">
            {t("allSubtitle")}
          </p>
        </div>
      </div>

      <CatalogueExplorer
        key={JSON.stringify(parsedSearch)}
        locale={typedLocale}
        initialSearchParams={parsedSearch}
        initialResult={initialResult}
        facets={facets}
      />
    </main>
  );
}
