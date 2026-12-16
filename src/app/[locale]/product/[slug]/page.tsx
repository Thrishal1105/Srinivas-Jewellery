import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLocalizedValue } from "@/features/catalogue/query";
import { routing } from "@/i18n/routing";
import { getPublicRobotsMeta } from "@/lib/seo";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo-schema";
import {
  getCategoryBySlug,
  getMaterialBySlug,
  getRelatedProductsService,
  listPublishedSlugsForSitemapService,
  resolveProductDetailService,
} from "@/server/services/catalogue-service";
import { getSiteSettingsService } from "@/server/services/content-service";
import type { AppLocale } from "@/types/locale";

export async function generateStaticParams() {
  const products = await listPublishedSlugsForSitemapService();
  return routing.locales.flatMap((locale) =>
    products.map((product) => ({ locale, slug: product.slug })),
  );
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const { preview } = await searchParams;
  const resolved = await resolveProductDetailService(slug, {
    preview: preview === "1",
  });
  if (resolved.kind !== "found") return {};

  const product = resolved.product;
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
    robots: getPublicRobotsMeta(
      resolved.isPreview || (typedLocale === "te" && !hasApprovedTelugu),
    ),
    alternates: {
      canonical: `/${typedLocale}/product/${slug}`,
      languages,
    },
  };
}

export default async function ProductDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { locale, slug } = await params;
  const { preview } = await searchParams;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const resolved = await resolveProductDetailService(slug, {
    preview: preview === "1",
  });

  if (resolved.kind === "redirect") {
    permanentRedirect(`/${typedLocale}/product/${resolved.newSlug}`);
  }
  if (resolved.kind === "not_found") {
    notFound();
  }

  const product = resolved.product;
  const [related, material, category, siteSettings] = await Promise.all([
    getRelatedProductsService(product, 4),
    getMaterialBySlug(product.materialSlug),
    getCategoryBySlug(product.categorySlug),
    getSiteSettingsService(),
  ]);

  const productName = getLocalizedValue(product.title, typedLocale).value;
  const materialName = material
    ? getLocalizedValue(material.name, typedLocale).value
    : product.materialSlug;
  const categoryName = category
    ? getLocalizedValue(category.name, typedLocale).value
    : product.categorySlug;

  return (
    <main>
      <JsonLd data={buildProductJsonLd(product, typedLocale, materialName)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: typedLocale === "te" ? "హోమ్" : "Home", path: `/${typedLocale}` },
          {
            name: materialName,
            path: `/${typedLocale}/jewellery/${product.materialSlug}`,
          },
          {
            name: categoryName,
            path: `/${typedLocale}/category/${product.categorySlug}`,
          },
          { name: productName, path: `/${typedLocale}/product/${product.slug}` },
        ])}
      />
      <ProductDetailView
        product={product}
        relatedProducts={related}
        locale={typedLocale}
        material={material}
        category={category}
        whatsappNumber={siteSettings.whatsappNumber}
        isPreview={resolved.isPreview}
      />
    </main>
  );
}
