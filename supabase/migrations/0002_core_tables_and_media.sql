-- 0002_core_tables_and_media.sql
-- Single-owner profile, media library (with composite type integrity), materials, categories, collections

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  is_owner boolean NOT NULL DEFAULT false,
  mfa_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enforce strict single-owner model at database level
CREATE UNIQUE INDEX idx_profiles_single_owner
  ON public.profiles (is_owner)
  WHERE is_owner = true;

CREATE TABLE public.media_library (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cloudinary_public_id text NOT NULL UNIQUE,
  secure_url text NOT NULL,
  resource_type public.media_resource_type_enum NOT NULL,
  file_format text NOT NULL,
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0),
  alt_text_en text,
  alt_text_te text,
  source_reference text,
  usage_permission text NOT NULL DEFAULT 'owner_verified',
  is_ai_generated boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_media_id_resource_type UNIQUE (id, resource_type)
);

CREATE TABLE public.materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_te text,
  description_en text,
  description_te text,
  cover_media_id uuid REFERENCES public.media_library(id) ON DELETE SET NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_te text,
  description_en text,
  description_te text,
  image_media_id uuid REFERENCES public.media_library(id) ON DELETE SET NULL,
  seo_title_en text,
  seo_title_te text,
  seo_desc_en text,
  seo_desc_te text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_te text,
  description_en text,
  description_te text,
  banner_media_id uuid REFERENCES public.media_library(id) ON DELETE SET NULL,
  promo_video_media_id uuid REFERENCES public.media_library(id) ON DELETE SET NULL,
  is_featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  status public.publication_status_enum NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
