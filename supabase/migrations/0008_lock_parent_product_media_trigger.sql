-- 0008_lock_parent_product_media_trigger.sql
-- Prevent Read Committed race conditions during concurrent inserts/updates on product_media
-- by acquiring a row-level lock on the parent product before counting existing images.

CREATE OR REPLACE FUNCTION public.fn_enforce_max_5_product_images()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  image_count integer;
BEGIN
  IF NEW.media_role = 'image' THEN
    PERFORM 1 FROM public.products WHERE id = NEW.product_id FOR UPDATE;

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
