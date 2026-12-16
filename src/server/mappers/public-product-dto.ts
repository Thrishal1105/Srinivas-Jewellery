import type {
  CategoryItem,
  MaterialItem,
  ProductItem,
} from "@/types/catalogue";
import type { AppLocale } from "@/types/locale";
import { getLocalizedValue } from "@/features/catalogue/query";

export interface PublicProductCardDto {
  id: string;
  sku: string;
  slug: string;
  title: string;
  material: { slug: string; name: string };
  category: { slug: string; name: string };
  availabilityStatus: ProductItem["availabilityStatus"];
  purityCode: string | null;
  weightGrams: number | null;
  primaryImage: { url: string; alt: string } | null;
  isFeatured: boolean;
  isBestseller: boolean;
  isSampleData: boolean;
  translationFallback: boolean;
}

export function mapProductToPublicCardDto(
  product: ProductItem,
  locale: AppLocale,
  materialMap: Map<string, MaterialItem>,
  categoryMap: Map<string, CategoryItem>,
): PublicProductCardDto {
  const localizedTitle = getLocalizedValue(product.title, locale);
  const mat = materialMap.get(product.materialSlug);
  const cat = categoryMap.get(product.categorySlug);
  const primaryImg =
    product.media.find((m) => m.role === "image" && m.isPrimary) ??
    product.media.find((m) => m.role === "image") ??
    null;

  return {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    title: localizedTitle.value,
    material: {
      slug: product.materialSlug,
      name: mat ? getLocalizedValue(mat.name, locale).value : product.materialSlug,
    },
    category: {
      slug: product.categorySlug,
      name: cat ? getLocalizedValue(cat.name, locale).value : product.categorySlug,
    },
    availabilityStatus: product.availabilityStatus,
    purityCode: product.purityCode,
    weightGrams: product.weightGrams,
    primaryImage: primaryImg
      ? {
          url: primaryImg.url,
          alt: getLocalizedValue(primaryImg.alt, locale).value,
        }
      : null,
    isFeatured: product.isFeatured,
    isBestseller: product.isBestseller,
    isSampleData: product.isSampleData,
    translationFallback: localizedTitle.isFallback || !product.isTranslationApproved,
  };
}
