import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CatalogueExplorer } from "@/components/products/CatalogueExplorer";
import {
  getLocalizedValue,
  getMaterialBySlug,
} from "@/features/catalogue/query";
import { MATERIALS } from "@/features/catalogue/sample-data";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/types/locale";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    MATERIALS.map((mat) => ({ locale, material: mat.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; material: string }>;
}): Promise<Metadata> {
  const { locale, material: slug } = await params;
  const mat = getMaterialBySlug(slug);
  if (!mat) return {};

  const title = getLocalizedValue(mat.name, locale as AppLocale).value;
  const description = getLocalizedValue(mat.description, locale as AppLocale).value;
  return {
    title,
    description,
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
}: {
  params: Promise<{ locale: string; material: string }>;
}) {
  const { locale, material: slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const mat = getMaterialBySlug(slug);
  if (!mat) {
    notFound();
  }

  return (
    <main>
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {getLocalizedValue(mat.name, typedLocale).value}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FAF7F0]/80 sm:text-base">
            {getLocalizedValue(mat.description, typedLocale).value}
          </p>
        </div>
      </div>

      <Suspense fallback={<div className="mx-auto max-w-7xl p-8">Loading...</div>}>
        <CatalogueExplorer locale={typedLocale} lockedMaterial={mat.slug} />
      </Suspense>
    </main>
  );
}
