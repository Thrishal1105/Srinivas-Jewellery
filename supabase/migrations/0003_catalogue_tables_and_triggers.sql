-- 0003_catalogue_tables_and_triggers.sql
-- Import jobs, products (strictly zero price columns), translations, media (max 5 images + 1 video), dynamic attributes, slug redirects

CREATE TABLE public.import_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type public.import_source_type_enum NOT NULL,
  source_identifier text NOT NULL,
  status public.import_job_status_enum NOT NULL DEFAULT 'queued',
  total_rows integer NOT NULL DEFAULT 0,
  imported_drafts integer NOT NULL DEFAULT 0,
  skipped_duplicates integer NOT NULL DEFAULT 0,
  failed_rows integer NOT NULL DEFAULT 0,
  report_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  initiated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  material_id uuid NOT NULL REFERENCES public.materials(id) ON DELETE RESTRICT,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  occasion text,
  purity_code text,
  weight_grams numeric(10, 3) CHECK (weight_grams IS NULL OR weight_grams > 0),
  availability_status public.availability_status_enum NOT NULL DEFAULT 'in_stock',
  is_featured boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  status public.publication_status_enum NOT NULL DEFAULT 'draft',
  is_archived boolean NOT NULL DEFAULT false,
  source_reference text,
  import_job_id uuid REFERENCES public.import_jobs(id) ON DELETE SET NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.product_translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  locale text NOT NULL CHECK (locale IN ('en', 'te')),
  title text NOT NULL,
  description text,
  seo_title text,
  seo_description text,
  is_ai_draft boolean NOT NULL DEFAULT false,
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_product_translation_locale UNIQUE (product_id, locale)
);

CREATE TABLE public.product_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  media_id uuid NOT NULL REFERENCES public.media_library(id) ON DELETE RESTRICT,
  media_role public.media_resource_type_enum NOT NULL,
  is_primary boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  alt_text_override_en text,
  alt_text_override_te text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_product_media_unique UNIQUE (product_id, media_id),
  CONSTRAINT fk_product_media_resource_type FOREIGN KEY (media_id, media_role)
    REFERENCES public.media_library(id, resource_type) ON DELETE RESTRICT,
  CONSTRAINT chk_product_media_video_not_primary CHECK (
    NOT (media_role = 'video' AND is_primary = true)
  )
);

CREATE UNIQUE INDEX idx_product_single_primary_image
  ON public.product_media (product_id)
  WHERE is_primary = true AND media_role = 'image';

CREATE UNIQUE INDEX idx_product_single_video
  ON public.product_media (product_id)
  WHERE media_role = 'video';

-- Enforce maximum 5 images per product
CREATE OR REPLACE FUNCTION public.fn_enforce_max_5_product_images()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  image_count integer;
BEGIN
  IF NEW.media_role = 'image' THEN
    SELECT count(*) INTO image_count
    FROM public.product_media
    WHERE product_id = NEW.product_id
      AND media_role = 'image'
      AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

    IF image_count >= 5 THEN
      RAISE EXCEPTION 'A product cannot have more than 5 images.'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_max_5_product_images
  BEFORE INSERT OR UPDATE ON public.product_media
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_enforce_max_5_product_images();

CREATE TABLE public.product_collections (
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (product_id, collection_id)
);

CREATE TABLE public.attribute_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  label_en text NOT NULL,
  label_te text,
  data_type public.attribute_data_type_enum NOT NULL DEFAULT 'text',
  unit text,
  allowed_values jsonb,
  is_filterable boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0
);

CREATE TABLE public.category_attributes (
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  attribute_id uuid NOT NULL REFERENCES public.attribute_definitions(id) ON DELETE CASCADE,
  is_required boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (category_id, attribute_id)
);

CREATE TABLE public.product_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  attribute_id uuid NOT NULL REFERENCES public.attribute_definitions(id) ON DELETE RESTRICT,
  value_text text,
  value_numeric numeric(12, 4),
  value_boolean boolean,
  unit text,
  CONSTRAINT uq_product_attribute UNIQUE (product_id, attribute_id),
  CONSTRAINT chk_product_attribute_non_empty CHECK (
    value_text IS NOT NULL OR value_numeric IS NOT NULL OR value_boolean IS NOT NULL
  )
);

CREATE TABLE public.slug_redirects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('product', 'category', 'collection')),
  old_slug text NOT NULL,
  new_slug text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_slug_redirect UNIQUE (entity_type, old_slug)
);
