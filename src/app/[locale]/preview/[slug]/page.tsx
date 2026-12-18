import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ProductDetailView } from "@/components/products/ProductDetailView";
import { getLocalizedValue } from "@/lib/i18n/localized";
import {
  getCategoryBySlug,
  getMaterialBySlug,
  getRelatedProductsService,
  resolveProductDetailService,
} from "@/server/services/catalogue-service";
import { getSiteSettingsService } from "@/server/services/content-service";
import type { AppLocale } from "@/types/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = await resolveProductDetailService(slug, { preview: true });
  if (resolved.kind !== "found") {
    return {
      robots: { index: false, follow: false },
    };
  }

  const typedLocale = locale as AppLocale;
  const title = getLocalizedValue(resolved.product.title, typedLocale).value;
  return {
    title: `[Preview] ${title}`,
    robots: { index: false, follow: false },
  };
}

export default async function OwnerProductPreviewPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const resolved = await resolveProductDetailService(slug, { preview: true });
  if (resolved.kind !== "found") {
    notFound();
  }

  const product = resolved.product;
  const [related, material, category, siteSettings] = await Promise.all([
    getRelatedProductsService(product, 4),
    getMaterialBySlug(product.materialSlug),
    getCategoryBySlug(product.categorySlug),
    getSiteSettingsService(),
  ]);

  return (
    <main>
      <ProductDetailView
        product={product}
        relatedProducts={related}
        locale={typedLocale}
        material={material}
        category={category}
        whatsappNumber={siteSettings.whatsappNumber}
        isPreview
      />
    </main>
  );
}
