import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CatalogueExplorer } from "@/components/products/CatalogueExplorer";
import {
  getCategoryBySlug,
  getLocalizedValue,
} from "@/features/catalogue/query";
import { CATEGORIES } from "@/features/catalogue/sample-data";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/types/locale";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    CATEGORIES.map((cat) => ({ locale, slug: cat.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return {};

  const title = getLocalizedValue(cat.name, locale as AppLocale).value;
  const description = getLocalizedValue(cat.description, locale as AppLocale).value;
  return {
    title,
    description,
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
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const cat = getCategoryBySlug(slug);
  if (!cat) {
    notFound();
  }

  return (
    <main>
      <div className="bg-[#141210] px-4 py-12 text-[#FAF7F0] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-3xl font-semibold text-[#C5A059] sm:text-4xl">
            {getLocalizedValue(cat.name, typedLocale).value}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FAF7F0]/80 sm:text-base">
            {getLocalizedValue(cat.description, typedLocale).value}
          </p>
        </div>
      </div>

      <Suspense fallback={<div className="mx-auto max-w-7xl p-8">Loading...</div>}>
        <CatalogueExplorer locale={typedLocale} lockedCategory={cat.slug} />
      </Suspense>
    </main>
  );
}
