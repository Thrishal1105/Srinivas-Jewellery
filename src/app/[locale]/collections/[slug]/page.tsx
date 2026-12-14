import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CatalogueExplorer } from "@/components/products/CatalogueExplorer";
import {
  getCollectionBySlug,
  getLocalizedValue,
} from "@/features/catalogue/query";
import { COLLECTIONS } from "@/features/catalogue/sample-data";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/types/locale";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    COLLECTIONS.map((col) => ({ locale, slug: col.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const col = getCollectionBySlug(slug);
  if (!col) return {};

  const title = getLocalizedValue(col.name, locale as AppLocale).value;
  const description = getLocalizedValue(col.description, locale as AppLocale).value;
  return {
    title,
    description,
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
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const col = getCollectionBySlug(slug);
  if (!col) {
    notFound();
  }

  return (
    <main>
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {getLocalizedValue(col.name, typedLocale).value}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FAF7F0]/80 sm:text-base">
            {getLocalizedValue(col.description, typedLocale).value}
          </p>
        </div>
      </div>

      <Suspense fallback={<div className="mx-auto max-w-7xl p-8">Loading...</div>}>
        <CatalogueExplorer locale={typedLocale} lockedCollection={col.slug} />
      </Suspense>
    </main>
  );
}
