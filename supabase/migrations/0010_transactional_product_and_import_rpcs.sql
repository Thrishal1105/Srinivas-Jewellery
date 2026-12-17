-- 0010_transactional_product_and_import_rpcs.sql
-- Atomic single-transaction RPC for creating/updating products and all child relations
-- Ensures zero partial updates or orphaned deletes if any translation/media/attribute check fails.

CREATE OR REPLACE FUNCTION public.fn_admin_save_product(
  p_actor_id uuid,
  p_product_id uuid,
  p_payload jsonb
)
RETURNS TABLE (
  id uuid,
  sku text,
  slug text,
  status public.publication_status_enum,
  old_slug text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
#variable_conflict use_column
DECLARE
  v_existing public.products%ROWTYPE;
  v_product public.products%ROWTYPE;
  v_is_create boolean := (p_product_id IS NULL);
  v_published_at timestamptz;
  v_status public.publication_status_enum;
  v_en jsonb;
  v_te jsonb;
  v_ai_media_count integer;
  v_item jsonb;
  v_idx integer;
BEGIN
  IF v_is_create THEN
    v_status := COALESCE((p_payload ->> 'status')::public.publication_status_enum, 'draft');
    v_published_at := CASE WHEN v_status = 'published' THEN now() ELSE NULL END;

    INSERT INTO public.products (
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
      source_reference,
      import_job_id,
      published_at
    )
    VALUES (
      p_payload ->> 'sku',
      p_payload ->> 'slug',
      (p_payload ->> 'materialId')::uuid,
      (p_payload ->> 'categoryId')::uuid,
      NULLIF(p_payload ->> 'occasion', ''),
      NULLIF(p_payload ->> 'purityCode', ''),
      CASE WHEN p_payload ? 'weightGrams' AND p_payload ->> 'weightGrams' IS NOT NULL
        THEN (p_payload ->> 'weightGrams')::numeric(10,3)
        ELSE NULL END,
      COALESCE((p_payload ->> 'availabilityStatus')::public.availability_status_enum, 'in_stock'),
      COALESCE((p_payload ->> 'isFeatured')::boolean, false),
      COALESCE((p_payload ->> 'isBestseller')::boolean, false),
      v_status,
      false,
      NULLIF(p_payload ->> 'sourceReference', ''),
      CASE WHEN p_payload ? 'importJobId' AND NULLIF(p_payload ->> 'importJobId', '') IS NOT NULL
        THEN (p_payload ->> 'importJobId')::uuid
        ELSE NULL END,
      v_published_at
    )
    RETURNING * INTO v_product;
  ELSE
    SELECT * INTO v_existing
    FROM public.products p
    WHERE p.id = p_product_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RETURN;
    END IF;

    v_status := COALESCE(
      (p_payload ->> 'status')::public.publication_status_enum,
      v_existing.status
    );
    v_published_at := CASE
      WHEN v_status = 'published' AND v_existing.published_at IS NULL THEN now()
      ELSE v_existing.published_at
    END;

    UPDATE public.products p
    SET
      sku = COALESCE(NULLIF(p_payload ->> 'sku', ''), v_existing.sku),
      slug = COALESCE(NULLIF(p_payload ->> 'slug', ''), v_existing.slug),
      material_id = CASE WHEN p_payload ? 'materialId' AND NULLIF(p_payload ->> 'materialId', '') IS NOT NULL
        THEN (p_payload ->> 'materialId')::uuid ELSE v_existing.material_id END,
      category_id = CASE WHEN p_payload ? 'categoryId' AND NULLIF(p_payload ->> 'categoryId', '') IS NOT NULL
        THEN (p_payload ->> 'categoryId')::uuid ELSE v_existing.category_id END,
      occasion = CASE WHEN p_payload ? 'occasion'
        THEN NULLIF(p_payload ->> 'occasion', '') ELSE v_existing.occasion END,
      purity_code = CASE WHEN p_payload ? 'purityCode'
        THEN NULLIF(p_payload ->> 'purityCode', '') ELSE v_existing.purity_code END,
      weight_grams = CASE WHEN p_payload ? 'weightGrams' THEN
        CASE WHEN p_payload ->> 'weightGrams' IS NULL OR p_payload ->> 'weightGrams' = '' THEN NULL
             ELSE (p_payload ->> 'weightGrams')::numeric(10,3) END
        ELSE v_existing.weight_grams END,
      availability_status = COALESCE(
        (p_payload ->> 'availabilityStatus')::public.availability_status_enum,
        v_existing.availability_status
      ),
      is_featured = COALESCE((p_payload ->> 'isFeatured')::boolean, v_existing.is_featured),
      is_bestseller = COALESCE((p_payload ->> 'isBestseller')::boolean, v_existing.is_bestseller),
      status = v_status,
      is_archived = COALESCE((p_payload ->> 'isArchived')::boolean, v_existing.is_archived),
      published_at = v_published_at
    WHERE p.id = p_product_id
    RETURNING * INTO v_product;

    IF v_product.slug <> v_existing.slug
      AND (v_existing.status = 'published' OR v_product.status = 'published') THEN
      INSERT INTO public.slug_redirects (entity_type, old_slug, new_slug)
      VALUES ('product', v_existing.slug, v_product.slug)
      ON CONFLICT (entity_type, old_slug)
      DO UPDATE SET new_slug = EXCLUDED.new_slug;
    END IF;
  END IF;

  -- Bilingual Translations
  IF p_payload ? 'translations' THEN
    v_en := (p_payload -> 'translations') -> 'en';
    IF v_en IS NOT NULL AND jsonb_typeof(v_en) = 'object' THEN
      INSERT INTO public.product_translations (
        product_id, locale, title, description, seo_title, seo_description, is_ai_draft, is_approved
      )
      VALUES (
        v_product.id,
        'en',
        v_en ->> 'title',
        NULLIF(v_en ->> 'description', ''),
        NULLIF(v_en ->> 'seoTitle', ''),
        NULLIF(v_en ->> 'seoDescription', ''),
        false,
        true
      )
      ON CONFLICT (product_id, locale) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        seo_title = EXCLUDED.seo_title,
        seo_description = EXCLUDED.seo_description,
        is_approved = true;
    END IF;

    v_te := (p_payload -> 'translations') -> 'te';
    IF v_te IS NOT NULL AND jsonb_typeof(v_te) = 'object' AND NULLIF(v_te ->> 'title', '') IS NOT NULL THEN
      INSERT INTO public.product_translations (
        product_id, locale, title, description, seo_title, seo_description, is_ai_draft, is_approved
      )
      VALUES (
        v_product.id,
        'te',
        v_te ->> 'title',
        NULLIF(v_te ->> 'description', ''),
        NULLIF(v_te ->> 'seoTitle', ''),
        NULLIF(v_te ->> 'seoDescription', ''),
        COALESCE((v_te ->> 'isAiDraft')::boolean, false),
        COALESCE((v_te ->> 'isApproved')::boolean, true)
      )
      ON CONFLICT (product_id, locale) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        seo_title = EXCLUDED.seo_title,
        seo_description = EXCLUDED.seo_description,
        is_ai_draft = EXCLUDED.is_ai_draft,
        is_approved = EXCLUDED.is_approved;
    END IF;
  END IF;

  -- Product Media (non-AI strictly enforced + 0008 concurrency trigger active)
  IF p_payload ? 'media' AND jsonb_typeof(p_payload -> 'media') = 'array' THEN
    SELECT count(*) INTO v_ai_media_count
    FROM public.media_library m
    WHERE m.is_ai_generated = true
      AND m.id IN (
        SELECT (elem ->> 'mediaId')::uuid
        FROM jsonb_array_elements(p_payload -> 'media') AS elem
      );

    IF v_ai_media_count > 0 THEN
      RAISE EXCEPTION 'AI-generated assets cannot be attached as genuine product photography or product videos.'
        USING ERRCODE = 'check_violation';
    END IF;

    DELETE FROM public.product_media WHERE product_id = v_product.id;

    v_idx := 0;
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload -> 'media') LOOP
      v_idx := v_idx + 1;
      INSERT INTO public.product_media (
        product_id, media_id, media_role, is_primary, sort_order, alt_text_override_en, alt_text_override_te
      )
      VALUES (
        v_product.id,
        (v_item ->> 'mediaId')::uuid,
        (v_item ->> 'mediaRole')::public.media_resource_type_enum,
        COALESCE((v_item ->> 'isPrimary')::boolean, false),
        COALESCE((v_item ->> 'sortOrder')::integer, v_idx),
        NULLIF(v_item ->> 'altTextOverrideEn', ''),
        NULLIF(v_item ->> 'altTextOverrideTe', '')
      );
    END LOOP;
  END IF;

  -- Collections
  IF p_payload ? 'collectionIds' AND jsonb_typeof(p_payload -> 'collectionIds') = 'array' THEN
    DELETE FROM public.product_collections WHERE product_id = v_product.id;

    INSERT INTO public.product_collections (product_id, collection_id, sort_order)
    SELECT v_product.id, cid::uuid, min(ord)::integer
    FROM jsonb_array_elements_text(p_payload -> 'collectionIds') WITH ORDINALITY AS t(cid, ord)
    GROUP BY cid::uuid;
  END IF;

  -- Dynamic Attributes
  IF p_payload ? 'attributes' AND jsonb_typeof(p_payload -> 'attributes') = 'array' THEN
    DELETE FROM public.product_attributes WHERE product_id = v_product.id;

    INSERT INTO public.product_attributes (
      product_id, attribute_id, value_text, value_numeric, value_boolean, unit
    )
    SELECT
      v_product.id,
      ad.id,
      NULLIF(elem ->> 'valueText', ''),
      CASE WHEN elem ? 'valueNumeric' AND elem ->> 'valueNumeric' IS NOT NULL AND elem ->> 'valueNumeric' <> ''
        THEN (elem ->> 'valueNumeric')::numeric(12,4) ELSE NULL END,
      CASE WHEN elem ? 'valueBoolean' AND elem ->> 'valueBoolean' IS NOT NULL
        THEN (elem ->> 'valueBoolean')::boolean ELSE NULL END,
      NULLIF(elem ->> 'unit', '')
    FROM jsonb_array_elements(p_payload -> 'attributes') AS elem
    INNER JOIN public.attribute_definitions ad ON ad.key = elem ->> 'attributeKey'
    WHERE NULLIF(elem ->> 'valueText', '') IS NOT NULL
       OR (elem ? 'valueNumeric' AND elem ->> 'valueNumeric' IS NOT NULL AND elem ->> 'valueNumeric' <> '')
       OR (elem ? 'valueBoolean' AND elem ->> 'valueBoolean' IS NOT NULL);
  END IF;

  -- Audit log
  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata_json)
  VALUES (
    p_actor_id,
    CASE WHEN v_is_create THEN 'product.create' ELSE 'product.update' END,
    'product',
    v_product.id::text,
    jsonb_build_object(
      'sku', v_product.sku,
      'slug', v_product.slug,
      'status', v_product.status,
      'oldSlug', COALESCE(v_existing.slug, v_product.slug)
    )
  );

  RETURN QUERY SELECT
    v_product.id,
    v_product.sku,
    v_product.slug,
    v_product.status,
    COALESCE(v_existing.slug, v_product.slug);
END;
$$;

REVOKE ALL ON FUNCTION public.fn_admin_save_product(uuid, uuid, jsonb) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.fn_admin_save_product(uuid, uuid, jsonb) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_admin_save_product(uuid, uuid, jsonb) TO service_role;
