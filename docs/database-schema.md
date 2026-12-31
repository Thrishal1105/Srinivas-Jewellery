# Database Schema

Products contain bilingual text and ordered image metadata. A singleton rates record stores INR per gram and update time. Restrict all mutations to the owner.

public.shop has one id=1 row, rev integer and data JSONB. Products contain id, m material, c category, n/t English/Telugu name, d/u description, s/v specifications, status and photos in display order. Photo key is a static path or media UUID prefix, with width, height and byte count for the large uploaded variant. Suffixes are -480.webp and -1600.webp. Rates are decimal strings in 22K, 24K, silver order. Empty values mean unavailable. updated is UTC ISO time. garbage holds detached object prefixes. Static reference files ship in the build and remain there when detached.

Anonymous database access is revoked. Only the configured UUID can read/update via RLS. Owner JWTs have direct row update rights, so treat the owner as trusted. Keep product data public-safe. No contacts or customer messages belong here. Revisit the singleton approach if the catalogue grows large or requires parallel editors.

Cloudinary public IDs are media/<uuid>-480 and media/<uuid>-1600. The .webp extension appears in delivery URLs only. Store the shared prefix once in photos[].key. No new SQL or provider credentials belong in shop data.

## Upgrade from version 1

There is no schema migration. All additions are optional properties of the existing JSONB data. A missing library or settings key is expected on old rows. A read does not initialize or modify these fields. Existing project credentials and Auth UUID still apply. Do not re-run database/migration.sql or database/seed.sql. See [the optional read-only check](../database/check-existing.sql).

- Products gain kind, grams, purity and size. Grams is an optional positive decimal string with up to three decimal places. Existing names, descriptions, custom notes and keys are retained. Automatically repeated material/category summaries are replaced by structured fields when editing.
- library contains uploaded photo metadata with display names. The application also discovers previously uploaded photos from existing products. Shared photos are identified by immutable keys. Deleting a product keeps uploaded media. Explicit image deletion is blocked until all references are detached.
- settings stores address, addressTe, hours, hoursTe, phone, whatsapp and map. Previously saved contact data takes precedence over default contact details. Empty hours mean call to confirm. A blank map link uses an address-based directions search.
- Old versions cannot enforce the new shared-photo deletion rules. Do not edit with an older client after adopting shared media. Preserve a separate backup of cloud files before changes.
