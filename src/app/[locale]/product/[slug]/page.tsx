import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import {
  getLocalizedValue,
  getProductBySlug,
  getPublishedProducts,
  getRelatedProducts,
} from "@/features/catalogue/query";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/types/locale";

export function generateStaticParams() {
  const products = getPublishedProducts();
  return routing.locales.flatMap((locale) =>
    products.map((product) => ({ locale, slug: product.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};

  const typedLocale = locale as AppLocale;
  const title = getLocalizedValue(product.title, typedLocale).value;
  const description = getLocalizedValue(product.description, typedLocale).value;
  const hasApprovedTelugu =
    product.isTranslationApproved &&
    Boolean(product.title.te && product.title.te.trim().length > 0);

  // Hreflang symmetry rule (seo-strategy.md & Phase 0 Audit Correction #5)
  const languages: Record<string, string> = {
    en: `/en/product/${slug}`,
    "x-default": `/en/product/${slug}`,
  };
  if (hasApprovedTelugu) {
    languages.te = `/te/product/${slug}`;
  }

  return {
    title,
    description,
    robots:
      typedLocale === "te" && !hasApprovedTelugu
        ? { index: false, follow: true }
        : { index: true, follow: true },
    alternates: {
      canonical: `/${typedLocale}/product/${slug}`,
      languages,
    },
  };
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = getRelatedProducts(product, 4);

  return (
    <main>
      <ProductDetailView
        product={product}
        relatedProducts={related}
        locale={typedLocale}
      />
    </main>
  );
}
