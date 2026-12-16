-- rollback_all.sql
-- Emergency dev-environment rollback script (reverse dependency order).
-- DO NOT run in production without a verified database snapshot backup.

DROP VIEW IF EXISTS public.public_metal_rates;
DROP VIEW IF EXISTS public.public_media_library;
DROP VIEW IF EXISTS public.public_products;

DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.site_settings CASCADE;
DROP TABLE IF EXISTS public.reviews CASCADE;
DROP TABLE IF EXISTS public.navigation_items CASCADE;
DROP TABLE IF EXISTS public.page_translations CASCADE;
DROP TABLE IF EXISTS public.pages CASCADE;
DROP TABLE IF EXISTS public.homepage_sections CASCADE;
DROP TABLE IF EXISTS public.metal_rates CASCADE;
DROP TABLE IF EXISTS public.slug_redirects CASCADE;
DROP TABLE IF EXISTS public.product_attributes CASCADE;
DROP TABLE IF EXISTS public.category_attributes CASCADE;
DROP TABLE IF EXISTS public.attribute_definitions CASCADE;
DROP TABLE IF EXISTS public.product_collections CASCADE;
DROP TABLE IF EXISTS public.product_media CASCADE;
DROP TABLE IF EXISTS public.product_translations CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.import_jobs CASCADE;
DROP TABLE IF EXISTS public.collections CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.materials CASCADE;
DROP TABLE IF EXISTS public.media_library CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

DROP FUNCTION IF EXISTS public.is_verified_owner();
DROP FUNCTION IF EXISTS public.fn_enforce_max_5_product_images();
DROP FUNCTION IF EXISTS public.fn_set_updated_at();

DROP TYPE IF EXISTS public.import_job_status_enum;
DROP TYPE IF EXISTS public.import_source_type_enum;
DROP TYPE IF EXISTS public.homepage_section_type_enum;
DROP TYPE IF EXISTS public.metal_type_enum;
DROP TYPE IF EXISTS public.attribute_data_type_enum;
DROP TYPE IF EXISTS public.media_resource_type_enum;
DROP TYPE IF EXISTS public.publication_status_enum;
DROP TYPE IF EXISTS public.availability_status_enum;
