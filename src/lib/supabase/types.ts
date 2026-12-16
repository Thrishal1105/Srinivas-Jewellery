import type {
  AvailabilityStatus,
  OccasionSlug,
  PublicationStatus,
} from "@/types/catalogue";

export type MediaResourceType = "image" | "video";
export type AttributeDataType = "text" | "number" | "enum" | "boolean";
export type MetalRateType = "gold_22k" | "gold_24k" | "silver";
export type HomepageSectionType =
  | "hero"
  | "jewellery_types"
  | "categories_grid"
  | "new_arrivals"
  | "collections_showcase"
  | "promo_video"
  | "bestsellers"
  | "services_highlight"
  | "about_teaser"
  | "craftsmanship"
  | "reviews"
  | "store_location";

export interface DbProfileRow {
  id: string;
  email: string;
  full_name: string;
  is_owner: boolean;
  mfa_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbMaterialRow {
  id: string;
  slug: string;
  name_en: string;
  name_te: string | null;
  description_en: string | null;
  description_te: string | null;
  cover_media_id: string | null;
  display_order: number;
  is_active: boolean;
}

export interface DbCategoryRow {
  id: string;
  slug: string;
  name_en: string;
  name_te: string | null;
  description_en: string | null;
  description_te: string | null;
  image_media_id: string | null;
  seo_title_en: string | null;
  seo_title_te: string | null;
  seo_desc_en: string | null;
  seo_desc_te: string | null;
  display_order: number;
  is_active: boolean;
}

export interface DbCollectionRow {
  id: string;
  slug: string;
  name_en: string;
  name_te: string | null;
  description_en: string | null;
  description_te: string | null;
  banner_media_id: string | null;
  promo_video_media_id: string | null;
  is_featured: boolean;
  display_order: number;
  status: PublicationStatus;
}

export interface DbPublicMediaRow {
  id: string;
  cloudinary_public_id: string;
  secure_url: string;
  resource_type: MediaResourceType;
  file_format: string;
  width: number;
  height: number;
  file_size_bytes: number;
  alt_text_en: string | null;
  alt_text_te: string | null;
  is_ai_generated: boolean;
  created_at: string;
}

export interface DbPublicProductRow {
  id: string;
  sku: string;
  slug: string;
  material_id: string;
  category_id: string;
  occasion: OccasionSlug | null;
  purity_code: string | null;
  weight_grams: number | null;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_bestseller: boolean;
  status: PublicationStatus;
  is_archived: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbProductTranslationRow {
  id: string;
  product_id: string;
  locale: "en" | "te";
  title: string;
  description: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_ai_draft: boolean;
  is_approved: boolean;
}

export interface DbPublicMetalRateRow {
  id: string;
  metal_type: MetalRateType;
  rate_inr: number;
  unit: string;
  recorded_at: string;
}

export interface DbHomepageSectionRow {
  id: string;
  section_key: string;
  section_type: HomepageSectionType;
  title_en: string | null;
  title_te: string | null;
  subtitle_en: string | null;
  subtitle_te: string | null;
  content_json: Record<string, unknown>;
  media_id: string | null;
  display_order: number;
  is_enabled: boolean;
}

export interface DbSiteSettingsRow {
  id: number;
  business_name_en: string;
  business_name_te: string | null;
  logo_media_id: string | null;
  whatsapp_number: string;
  phone_display: string | null;
  email: string | null;
  address_en: string | null;
  address_te: string | null;
  business_hours_en: string | null;
  business_hours_te: string | null;
  google_maps_embed_url: string | null;
  google_maps_link: string | null;
  google_business_profile_url: string | null;
  social_links_json: Record<string, string>;
  floating_whatsapp_enabled: boolean;
  metal_rate_bar_enabled: boolean;
  default_seo_json: Record<string, unknown>;
}
