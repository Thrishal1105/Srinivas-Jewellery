-- 0006_rls_policies_and_views.sql
-- Hardened owner helper, RLS across all 22 tables, column protection & security_invoker public views

CREATE OR REPLACE FUNCTION public.is_verified_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.is_owner = true
  )
  AND coalesce((auth.jwt() ->> 'aal') = 'aal2', false);
$$;

REVOKE ALL ON FUNCTION public.is_verified_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_verified_owner() TO authenticated;

-- Enable RLS on all 22 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attribute_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.category_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slug_redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metal_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Sensitive internal tables: zero anon access
REVOKE ALL ON public.profiles, public.import_jobs, public.audit_logs FROM anon;

-- Protect internal columns on publicly readable tables
REVOKE SELECT ON public.products, public.media_library, public.metal_rates FROM anon;

GRANT SELECT (
  id,
  sku,
  slug,
  material_id,
  category_id,
  occasion,
  purity_code,
  weight_grams,
  availability_status,
  is_featured,
  is_bestseller,
  status,
  is_archived,
  published_at,
  created_at,
  updated_at
) ON public.products TO anon;

GRANT SELECT (
  id,
  cloudinary_public_id,
  secure_url,
  resource_type,
  file_format,
  width,
  height,
  file_size_bytes,
  alt_text_en,
  alt_text_te,
  is_ai_generated,
  created_at
) ON public.media_library TO anon;

GRANT SELECT (
  id,
  metal_type,
  rate_inr,
  unit,
  recorded_at
) ON public.metal_rates TO anon;

-- Public Views respecting caller RLS policies (PostgreSQL 15+ security_invoker)
CREATE OR REPLACE VIEW public.public_products
WITH (security_invoker = true) AS
SELECT
  id,
  sku,
  slug,
  material_id,
  category_id,
  occasion,
  purity_code,
  weight_grams,
  availability_status,
  is_featured,
  is_bestseller,
  status,
  is_archived,
  published_at,
  created_at,
  updated_at
FROM public.products;

CREATE OR REPLACE VIEW public.public_media_library
WITH (security_invoker = true) AS
SELECT
  id,
  cloudinary_public_id,
  secure_url,
  resource_type,
  file_format,
  width,
  height,
  file_size_bytes,
  alt_text_en,
  alt_text_te,
  is_ai_generated,
  created_at
FROM public.media_library;

CREATE OR REPLACE VIEW public.public_metal_rates
WITH (security_invoker = true) AS
SELECT
  id,
  metal_type,
  rate_inr,
  unit,
  recorded_at
FROM public.metal_rates;

GRANT SELECT ON
  public.public_products,
  public.public_media_library,
  public.public_metal_rates
TO anon, authenticated;

-- Public SELECT RLS Policies
CREATE POLICY "Public can read active materials"
  ON public.materials FOR SELECT
  USING (is_active = true);

CREATE POLICY "Public can read active categories"
  ON public.categories FOR SELECT
  USING (is_active = true);

CREATE POLICY "Public can read published collections"
  ON public.collections FOR SELECT
  USING (status = 'published');

CREATE POLICY "Public can read media library"
  ON public.media_library FOR SELECT
  USING (true);

CREATE POLICY "Public can read published non-archived products"
  ON public.products FOR SELECT
  USING (status = 'published' AND is_archived = false);

CREATE POLICY "Public can read translations of published products"
  ON public.product_translations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_translations.product_id
        AND p.status = 'published'
        AND p.is_archived = false
    )
  );

CREATE POLICY "Public can read media of published products"
  ON public.product_media FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_media.product_id
        AND p.status = 'published'
        AND p.is_archived = false
    )
  );

CREATE POLICY "Public can read collections of published products"
  ON public.product_collections FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_collections.product_id
        AND p.status = 'published'
        AND p.is_archived = false
    )
  );

CREATE POLICY "Public can read attribute definitions"
  ON public.attribute_definitions FOR SELECT
  USING (true);

CREATE POLICY "Public can read category attributes"
  ON public.category_attributes FOR SELECT
  USING (true);

CREATE POLICY "Public can read attributes of published products"
  ON public.product_attributes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_attributes.product_id
        AND p.status = 'published'
        AND p.is_archived = false
    )
  );

CREATE POLICY "Public can read slug redirects"
  ON public.slug_redirects FOR SELECT
  USING (true);

CREATE POLICY "Public can read metal rates"
  ON public.metal_rates FOR SELECT
  USING (true);

CREATE POLICY "Public can read enabled homepage sections"
  ON public.homepage_sections FOR SELECT
  USING (is_enabled = true);

CREATE POLICY "Public can read published pages"
  ON public.pages FOR SELECT
  USING (status = 'published');

CREATE POLICY "Public can read published page translations"
  ON public.page_translations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.pages pg
      WHERE pg.id = page_translations.page_id
        AND pg.status = 'published'
    )
  );

CREATE POLICY "Public can read enabled navigation items"
  ON public.navigation_items FOR SELECT
  USING (is_enabled = true);

CREATE POLICY "Public can read approved verified reviews"
  ON public.reviews FOR SELECT
  USING (is_approved = true AND permission_verified = true);

CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  USING (true);

-- Owner (aal2 + is_owner) Full Admin Policies across all 22 tables
CREATE POLICY "Owner can read own profile (aal1 allowed for MFA gate)"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND is_owner = true);

CREATE POLICY "Verified owner can manage profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages materials"
  ON public.materials FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages categories"
  ON public.categories FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages collections"
  ON public.collections FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages media_library"
  ON public.media_library FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages import_jobs"
  ON public.import_jobs FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages products"
  ON public.products FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages product_translations"
  ON public.product_translations FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages product_media"
  ON public.product_media FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages product_collections"
  ON public.product_collections FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages attribute_definitions"
  ON public.attribute_definitions FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages category_attributes"
  ON public.category_attributes FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages product_attributes"
  ON public.product_attributes FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages slug_redirects"
  ON public.slug_redirects FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages metal_rates"
  ON public.metal_rates FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages homepage_sections"
  ON public.homepage_sections FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages pages"
  ON public.pages FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages page_translations"
  ON public.page_translations FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages navigation_items"
  ON public.navigation_items FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages reviews"
  ON public.reviews FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner manages site_settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());

CREATE POLICY "Verified owner reads and appends audit_logs"
  ON public.audit_logs FOR ALL
  TO authenticated
  USING (public.is_verified_owner())
  WITH CHECK (public.is_verified_owner());
