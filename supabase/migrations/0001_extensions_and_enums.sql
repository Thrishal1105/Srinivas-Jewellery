-- 0001_extensions_and_enums.sql
-- Srinivas Jewellery & Works — Core PostgreSQL Extensions & Enumerated Types

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TYPE public.availability_status_enum AS ENUM (
  'in_stock',
  'out_of_stock',
  'made_to_order'
);

CREATE TYPE public.publication_status_enum AS ENUM (
  'draft',
  'published'
);

CREATE TYPE public.media_resource_type_enum AS ENUM (
  'image',
  'video'
);

CREATE TYPE public.attribute_data_type_enum AS ENUM (
  'text',
  'number',
  'enum',
  'boolean'
);

CREATE TYPE public.metal_type_enum AS ENUM (
  'gold_22k',
  'gold_24k',
  'silver'
);

CREATE TYPE public.homepage_section_type_enum AS ENUM (
  'hero',
  'jewellery_types',
  'categories_grid',
  'new_arrivals',
  'collections_showcase',
  'promo_video',
  'bestsellers',
  'services_highlight',
  'about_teaser',
  'craftsmanship',
  'reviews',
  'store_location'
);

CREATE TYPE public.import_source_type_enum AS ENUM (
  'csv_excel',
  'authorized_external'
);

CREATE TYPE public.import_job_status_enum AS ENUM (
  'queued',
  'processing',
  'completed',
  'completed_with_errors',
  'failed'
);
