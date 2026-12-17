-- 0009_catalogue_performance_rpc.sql
-- 1. Database-level filtering, FTS/trigram/SKU search, sorting, and pagination RPC
-- 2. Defense-in-depth write privilege tightening on anon/authenticated public schema tables

CREATE OR REPLACE FUNCTION public.fn_search_published_product_ids(
  p_material_slug text DEFAULT NULL,
  p_category_slug text DEFAULT NULL,
  p_collection_slug text DEFAULT NULL,
  p_purity text DEFAULT NULL,
  p_weight_min numeric DEFAULT NULL,
  p_weight_max numeric DEFAULT NULL,
  p_occasion text DEFAULT NULL,
  p_availability text DEFAULT NULL,
  p_q text DEFAULT NULL,
  p_locale text DEFAULT 'en',
  p_sort text DEFAULT 'newest',
  p_limit integer DEFAULT 24,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  product_id uuid,
  total_count bigint
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  WITH params AS (
    SELECT
      nullif(trim(p_material_slug), '') AS mat_slug,
      nullif(trim(p_category_slug), '') AS cat_slug,
      nullif(trim(p_collection_slug), '') AS col_slug,
      nullif(trim(p_purity), '') AS purity_val,
      nullif(trim(p_occasion), '') AS occ_val,
      nullif(trim(p_availability), '') AS avail_val,
      nullif(trim(p_q), '') AS q_raw,
      replace(replace(replace(coalesce(nullif(trim(p_q), ''), ''), '\', '\\'), '%', '\%'), '_', '\_') AS q_esc,
      CASE WHEN p_locale = 'te' THEN 'te' ELSE 'en' END AS loc,
      CASE
        WHEN p_sort IN ('newest', 'featured', 'name_asc') THEN p_sort
        ELSE 'newest'
      END AS sort_key,
      LEAST(GREATEST(coalesce(p_limit, 24), 1), 48) AS safe_limit,
      GREATEST(coalesce(p_offset, 0), 0) AS safe_offset
  ),
  matched AS (
    SELECT
      p.id,
      p.is_featured,
      p.published_at,
      CASE
        WHEN par.q_raw IS NOT NULL AND lower(p.sku) LIKE lower(par.q_esc) || '%' ESCAPE '\' THEN 0
        ELSE 1
      END AS sku_rank,
      coalesce(
        CASE WHEN par.loc = 'te' THEN nullif(te_tr.title, '') ELSE NULL END,
        en_tr.title,
        p.sku
      ) AS sort_title
    FROM public.products p
    CROSS JOIN params par
    JOIN public.materials m ON m.id = p.material_id AND m.is_active = true
    JOIN public.categories c ON c.id = p.category_id AND c.is_active = true
    LEFT JOIN public.product_translations en_tr ON en_tr.product_id = p.id AND en_tr.locale = 'en'
    LEFT JOIN public.product_translations te_tr ON te_tr.product_id = p.id AND te_tr.locale = 'te'
    WHERE p.status = 'published'
      AND p.is_archived = false
      AND (par.mat_slug IS NULL OR m.slug = par.mat_slug)
      AND (par.cat_slug IS NULL OR c.slug = par.cat_slug)
      AND (par.purity_val IS NULL OR lower(p.purity_code) = lower(par.purity_val))
      AND (p_weight_min IS NULL OR p.weight_grams >= p_weight_min)
      AND (p_weight_max IS NULL OR p.weight_grams <= p_weight_max)
      AND (par.occ_val IS NULL OR p.occasion = par.occ_val)
      AND (par.avail_val IS NULL OR p.availability_status::text = par.avail_val)
      AND (
        par.col_slug IS NULL
        OR EXISTS (
          SELECT 1
          FROM public.product_collections pc
          JOIN public.collections col ON col.id = pc.collection_id
          WHERE pc.product_id = p.id
            AND col.slug = par.col_slug
            AND col.status = 'published'
        )
      )
      AND (
        par.q_raw IS NULL
        OR p.sku ILIKE '%' || par.q_esc || '%' ESCAPE '\'
        OR m.slug ILIKE '%' || par.q_esc || '%' ESCAPE '\'
        OR c.slug ILIKE '%' || par.q_esc || '%' ESCAPE '\'
        OR EXISTS (
          SELECT 1
          FROM public.product_translations pt
          WHERE pt.product_id = p.id
            AND (
              pt.title ILIKE '%' || par.q_esc || '%' ESCAPE '\'
              OR coalesce(pt.description, '') ILIKE '%' || par.q_esc || '%' ESCAPE '\'
              OR to_tsvector('simple', coalesce(pt.title, '') || ' ' || coalesce(pt.description, ''))
                 @@ plainto_tsquery('simple', par.q_raw)
            )
        )
      )
  )
  SELECT
    matched.id AS product_id,
    count(*) OVER() AS total_count
  FROM matched, params par
  ORDER BY
    matched.sku_rank ASC,
    CASE WHEN par.sort_key = 'featured' THEN (CASE WHEN matched.is_featured THEN 0 ELSE 1 END) ELSE 0 END ASC,
    CASE WHEN par.sort_key = 'name_asc' THEN lower(matched.sort_title) ELSE '' END ASC,
    matched.published_at DESC NULLS LAST,
    matched.id DESC
  LIMIT (SELECT safe_limit FROM params)
  OFFSET (SELECT safe_offset FROM params);
$$;

REVOKE ALL ON FUNCTION public.fn_search_published_product_ids(
  text, text, text, text, numeric, numeric, text, text, text, text, text, integer, integer
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.fn_search_published_product_ids(
  text, text, text, text, numeric, numeric, text, text, text, text, text, integer, integer
) TO anon, authenticated;

-- Defense-in-depth: anon should never have DML/DDL privileges on public tables
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE TRUNCATE ON ALL TABLES IN SCHEMA public FROM authenticated;
