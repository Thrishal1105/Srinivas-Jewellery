-- Optional diagnostic for an already initialized project. Run in the SQL editor.
-- Returns counts and key presence only. Makes no changes and reads no credentials.
select id, rev, jsonb_array_length(data->'products') as product_count,
       jsonb_array_length(data->'rates') as rate_slots,
       data ? 'settings' as has_settings, data ? 'library' as has_library
from public.shop where id=1;
