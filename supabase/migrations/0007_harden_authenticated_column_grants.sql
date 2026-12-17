-- 0007_harden_authenticated_column_grants.sql
-- Restrict authenticated role column grants on public tables containing internal columns
-- (Admin server routes use service_role, while any authenticated non-owner JWT cannot query internal columns.)

REVOKE SELECT ON public.products, public.media_library, public.metal_rates FROM authenticated;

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
) ON public.products TO authenticated;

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
) ON public.media_library TO authenticated;

GRANT SELECT (
  id,
  metal_type,
  rate_inr,
  unit,
  recorded_at
) ON public.metal_rates TO authenticated;
