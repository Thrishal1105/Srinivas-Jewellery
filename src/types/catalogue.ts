import type { AppLocale } from "@/types/locale";

export type JewelleryMaterialSlug =
  | "gold"
  | "silver"
  | "platinum"
  | "diamond"
  | "artificial";

export type AvailabilityStatus = "in_stock" | "out_of_stock" | "made_to_order";
export type PublicationStatus = "draft" | "published";
export type OccasionSlug =
  | "bridal"
  | "festive"
  | "daily_wear"
  | "traditional"
  | "modern"
  | "gifting";

export type CatalogueSortOption = "newest" | "featured" | "name_asc";

export interface LocalizedText {
  en: string;
  te: string | null;
}

export interface MaterialItem {
  id: string;
  slug: JewelleryMaterialSlug;
  name: LocalizedText;
  description: LocalizedText;
  coverImage: string;
  displayOrder: number;
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  image: string;
  displayOrder: number;
}

export interface CollectionItem {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  bannerImage: string;
  isFeatured: boolean;
  displayOrder: number;
}

export interface ProductMediaItem {
  id: string;
  url: string;
  role: "image" | "video";
  isPrimary: boolean;
  sortOrder: number;
  alt: LocalizedText;
  posterUrl?: string;
}

export interface ProductSpecification {
  key: string;
  label: LocalizedText;
  value: string | null;
  unit?: string;
}

/**
 * Public product shape mirroring Phase 3 database-schema.md.
 * Zero price fields exist anywhere in this interface.
 */
export interface ProductItem {
  id: string;
  sku: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  materialSlug: JewelleryMaterialSlug;
  categorySlug: string;
  collectionSlugs: string[];
  occasion: OccasionSlug;
  purityCode: string | null;
  weightGrams: number | null;
  availabilityStatus: AvailabilityStatus;
  specifications: ProductSpecification[];
  media: ProductMediaItem[];
  isFeatured: boolean;
  isBestseller: boolean;
  status: PublicationStatus;
  isArchived: boolean;
  isTranslationApproved: boolean;
  isSampleData: boolean;
  publishedAt: string;
  seoTitle?: LocalizedText;
  seoDescription?: LocalizedText;
}

export interface MetalRateEntry {
  metalType: "gold_22k" | "gold_24k" | "silver";
  rateInr: number;
  unit: "per_gram";
  recordedAt: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: LocalizedText;
  source: string;
  isSamplePlaceholder: boolean;
  reviewedAt: string;
}

export interface SiteSettings {
  businessName: LocalizedText;
  proprietor: LocalizedText;
  logoUrl: string;
  whatsappNumber: string;
  phoneDisplay: string;
  address: LocalizedText;
  businessHours: LocalizedText;
  googleMapsUrl: string;
  googleMapsEmbedUrl?: string | null;
  googleBusinessProfileUrl: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  tagline: LocalizedText;
}

export interface CatalogueQueryParams {
  locale: AppLocale;
  q?: string;
  material?: string;
  category?: string;
  collection?: string;
  purity?: string;
  weightMin?: number;
  weightMax?: number;
  occasion?: string;
  availability?: AvailabilityStatus;
  sort?: CatalogueSortOption;
  page?: number;
  limit?: number;
}
