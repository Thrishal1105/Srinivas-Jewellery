import { getSiteUrl } from "@/lib/seo";
import { getLocalizedValue } from "@/features/catalogue/query";
import type { ProductItem, SiteSettings } from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";

export function buildStoreJsonLd(settings: SiteSettings, locale: AppLocale) {
  const origin = getSiteUrl().origin;
  const businessName = getLocalizedValue(settings.businessName, locale).value;
  const address = getLocalizedValue(settings.address, locale).value;
  const sameAs = Object.values(settings.socialLinks).filter(
    (v): v is string => Boolean(v && v.trim().length > 0),
  );

  return {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: businessName,
    url: `${origin}/${locale}`,
    logo: `${origin}${settings.logoUrl}`,
    telephone: settings.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress: address,
      addressLocality: "Wanaparthy",
      addressRegion: "Telangana",
      addressCountry: "IN",
    },
    hasMap: settings.googleMapsUrl,
    openingHours: "Mo-Su 10:00-19:00",
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildProductJsonLd(
  product: ProductItem,
  locale: AppLocale,
  materialName: string,
) {
  const origin = getSiteUrl().origin;
  const title = getLocalizedValue(product.title, locale).value;
  const description = getLocalizedValue(product.description, locale).value;
  const images = product.media
    .filter((m) => m.role === "image")
    .slice(0, 5)
    .map((m) => (m.url.startsWith("http") ? m.url : `${origin}${m.url}`));

  // Zero-Price Rule: intentionally omit `offers`, `price`, and `priceCurrency`
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    sku: product.sku,
    description,
    material: materialName,
    brand: {
      "@type": "Brand",
      name: "Srinivas Jewellery & Works",
    },
    image: images,
    url: `${origin}/${locale}/product/${product.slug}`,
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  const origin = getSiteUrl().origin;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}
