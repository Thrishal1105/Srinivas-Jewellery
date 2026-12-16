-- 0005_indexes_and_updated_at.sql
-- Performance indexes and shared updated_at triggers across mutable tables

CREATE OR REPLACE FUNCTION public.fn_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_materials_updated_at
  BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_collections_updated_at
  BEFORE UPDATE ON public.collections
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_product_translations_updated_at
  BEFORE UPDATE ON public.product_translations
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_homepage_sections_updated_at
  BEFORE UPDATE ON public.homepage_sections
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_page_translations_updated_at
  BEFORE UPDATE ON public.page_translations
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_navigation_items_updated_at
  BEFORE UPDATE ON public.navigation_items
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

-- Catalogue & Search Indexes
CREATE INDEX idx_products_public_filter
  ON public.products (
    status,
    is_archived,
    material_id,
    category_id,
    availability_status,
    published_at DESC,
    id DESC
  );

CREATE INDEX idx_products_featured_bestseller
  ON public.products (is_featured, is_bestseller)
  WHERE status = 'published' AND is_archived = false;

CREATE INDEX idx_products_purity_weight
  ON public.products (purity_code, weight_grams)
  WHERE status = 'published' AND is_archived = false;

CREATE INDEX idx_products_sku_trgm
  ON public.products USING GIN (sku gin_trgm_ops);

CREATE INDEX idx_product_translations_search
  ON public.product_translations USING GIN (
    to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, ''))
  );

CREATE INDEX idx_product_translations_title_trgm
  ON public.product_translations USING GIN (title gin_trgm_ops);

CREATE INDEX idx_product_media_product_sort
  ON public.product_media (product_id, sort_order);

CREATE INDEX idx_product_collections_collection
  ON public.product_collections (collection_id, product_id);

CREATE INDEX idx_metal_rates_latest
  ON public.metal_rates (metal_type, recorded_at DESC);

CREATE INDEX idx_audit_logs_created
  ON public.audit_logs (created_at DESC);
