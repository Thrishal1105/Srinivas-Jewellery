-- 0004_cms_settings_and_audit.sql
-- Metal rates, CMS homepage sections, bilingual pages, navigation, reviews, site settings, audit logs

CREATE TABLE public.metal_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metal_type public.metal_type_enum NOT NULL,
  rate_inr numeric(10, 2) NOT NULL CHECK (rate_inr > 0),
  unit text NOT NULL DEFAULT 'per_gram',
  recorded_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes text
);

CREATE TABLE public.homepage_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text NOT NULL UNIQUE,
  section_type public.homepage_section_type_enum NOT NULL,
  title_en text,
  title_te text,
  subtitle_en text,
  subtitle_te text,
  content_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  media_id uuid REFERENCES public.media_library(id) ON DELETE SET NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  status public.publication_status_enum NOT NULL DEFAULT 'published',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.page_translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  locale text NOT NULL CHECK (locale IN ('en', 'te')),
  title text NOT NULL,
  content_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  seo_title text,
  seo_description text,
  is_approved boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_page_translation_locale UNIQUE (page_id, locale)
);

CREATE TABLE public.navigation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location text NOT NULL CHECK (location IN ('header', 'mega_menu', 'footer')),
  parent_id uuid REFERENCES public.navigation_items(id) ON DELETE CASCADE,
  label_en text NOT NULL,
  label_te text,
  href text NOT NULL,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  image_media_id uuid REFERENCES public.media_library(id) ON DELETE SET NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text_en text NOT NULL,
  review_text_te text,
  source text NOT NULL,
  permission_verified boolean NOT NULL DEFAULT false,
  is_approved boolean NOT NULL DEFAULT false,
  reviewed_at date,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.site_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name_en text NOT NULL,
  business_name_te text,
  logo_media_id uuid REFERENCES public.media_library(id) ON DELETE SET NULL,
  whatsapp_number text NOT NULL,
  phone_display text,
  email text,
  address_en text,
  address_te text,
  business_hours_en text,
  business_hours_te text,
  google_maps_embed_url text,
  google_maps_link text,
  google_business_profile_url text,
  social_links_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  floating_whatsapp_enabled boolean NOT NULL DEFAULT true,
  metal_rate_bar_enabled boolean NOT NULL DEFAULT true,
  default_seo_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  metadata_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);
