# Database Schema Specification — Srinivasa Jewellery & Works

**Requirement Coverage:** `REQ-CAT-001`..`007`, `REQ-HMP-002`..`003`, `REQ-MET-001`, `REQ-I18N-001`, `REQ-IMP-001`..`002`, `REQ-MED-001`, `REQ-REV-001`, `REQ-SEC-001`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Section 27

> **[PROPOSED TECHNICAL DECISION]:** The 21 core tables from `source-requirements.md` Section 27 are refined below into normalized PostgreSQL DDL, plus one supporting table (`slug_redirects`) to satisfy Section 30 URL redirect requirements when a product slug changes. Exact migration scripts will live in `supabase/migrations/` starting Phase 3.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    materials ||--o{ products : classifies
    categories ||--o{ products : categorizes
    categories ||--o{ category_attributes : defines
    attribute_definitions ||--o{ category_attributes : binds
    attribute_definitions ||--o{ product_attributes : types
    products ||--o{ product_translations : has_locales
    products ||--o{ product_media : attaches
    media_library ||--o{ product_media : referenced_by
    products ||--o{ product_collections : joins
    collections ||--o{ product_collections : groups
    products ||--o{ product_attributes : specifies
    products ||--o{ slug_redirects : redirects_from
    pages ||--o{ page_translations : has_locales
    navigation_items ||--o{ navigation_items : parent_of
    categories ||--o{ navigation_items : thumbnails
    profiles ||--o{ audit_logs : performs
    profiles ||--o{ metal_rates : updates
    profiles ||--o{ import_jobs : initiates
```

---

## 2. Core Enums & Extensions

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TYPE availability_status_enum AS ENUM ('in_stock', 'out_of_stock', 'made_to_order');
CREATE TYPE publication_status_enum AS ENUM ('draft', 'published');
CREATE TYPE media_resource_type_enum AS ENUM ('image', 'video');
CREATE TYPE attribute_data_type_enum AS ENUM ('text', 'number', 'enum', 'boolean');
CREATE TYPE metal_type_enum AS ENUM ('gold_22k', 'gold_24k', 'silver');
CREATE TYPE homepage_section_type_enum AS ENUM (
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
CREATE TYPE import_source_type_enum AS ENUM ('csv_excel', 'authorized_external');
CREATE TYPE import_job_status_enum AS ENUM ('queued', 'processing', 'completed', 'completed_with_errors', 'failed');
```

---

## 3. Complete Table Specifications (21 Core Tables + 1 Supporting Table)

### 3.1 `profiles` (Single Authorized Admin)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE` | Matches Supabase Auth UID |
| `email` | `text` | `NOT NULL UNIQUE` | Owner email |
| `full_name` | `text` | `NOT NULL` | Display name in audit logs |
| `is_owner` | `boolean` | `NOT NULL DEFAULT false` | Only one `true` row enforced via partial unique index |
| `mfa_verified_at` | `timestamptz` | | Optional informational audit field |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

*Constraint:* `CREATE UNIQUE INDEX idx_profiles_single_owner ON profiles (is_owner) WHERE is_owner = true;` — enforces single-owner model at DB level.

### 3.2 `materials` (Gold, Silver, Platinum, Diamond, Artificial)
| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `slug` | `text` | `NOT NULL UNIQUE` |
| `name_en` | `text` | `NOT NULL` |
| `name_te` | `text` | |
| `description_en` | `text` | |
| `description_te` | `text` | |
| `cover_media_id` | `uuid` | `REFERENCES media_library(id) ON DELETE SET NULL` |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 3.3 `categories`
| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `slug` | `text` | `NOT NULL UNIQUE` |
| `name_en` | `text` | `NOT NULL` |
| `name_te` | `text` | |
| `description_en` | `text` | |
| `description_te` | `text` | |
| `image_media_id` | `uuid` | `REFERENCES media_library(id) ON DELETE SET NULL` (mega menu image) |
| `seo_title_en` / `seo_title_te` | `text` | |
| `seo_desc_en` / `seo_desc_te` | `text` | |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 3.4 `collections`
| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `slug` | `text` | `NOT NULL UNIQUE` |
| `name_en` | `text` | `NOT NULL` |
| `name_te` | `text` | |
| `description_en` | `text` | |
| `description_te` | `text` | |
| `banner_media_id` | `uuid` | `REFERENCES media_library(id) ON DELETE SET NULL` |
| `promo_video_media_id` | `uuid` | `REFERENCES media_library(id) ON DELETE SET NULL` |
| `is_featured` | `boolean` | `NOT NULL DEFAULT false` |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `status` | `publication_status_enum` | `NOT NULL DEFAULT 'draft'` |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 3.5 `media_library`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `cloudinary_public_id` | `text` | `NOT NULL UNIQUE` | |
| `secure_url` | `text` | `NOT NULL` | HTTPS Cloudinary URL |
| `resource_type` | `media_resource_type_enum` | `NOT NULL` | `image` or `video` |
| `file_format` | `text` | `NOT NULL` | `webp`, `jpg`, `png`, `mp4`, `webm` |
| `width` / `height` | `integer` | `CHECK (width > 0 AND height > 0)` | |
| `file_size_bytes` | `bigint` | `NOT NULL CHECK (file_size_bytes > 0)` | |
| `alt_text_en` / `alt_text_te` | `text` | | |
| `source_reference` | `text` | | Owner upload / authorized source / Veo+Remotion (internal only) |
| `usage_permission` | `text` | `NOT NULL DEFAULT 'owner_verified'` | Permission provenance (internal only) |
| `is_ai_generated` | `boolean` | `NOT NULL DEFAULT false` | Prevents misrepresenting AI media as real stock |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

*Constraint:* `UNIQUE (id, resource_type)` — supports composite foreign-key validation from `product_media`.

### 3.6 `products`
> **Zero-Price Rule:** Notice there is **no price column** anywhere in `products` or related tables.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `sku` | `text` | `NOT NULL UNIQUE` | E.g. `SJW-GLD-001` |
| `slug` | `text` | `NOT NULL UNIQUE` | URL slug |
| `material_id` | `uuid` | `NOT NULL REFERENCES materials(id) ON DELETE RESTRICT` | Primary jewellery type |
| `category_id` | `uuid` | `NOT NULL REFERENCES categories(id) ON DELETE RESTRICT` | |
| `occasion` | `text` | | Standardized filter value (`bridal`, `festive`, `daily_wear`, `traditional`, `modern`, `gifting`) |
| `purity_code` | `text` | | Normalized filter field (`22K`, `24K`, `18K`, `916`, `925`, `950`, etc.) |
| `weight_grams` | `numeric(10,3)` | `CHECK (weight_grams IS NULL OR weight_grams > 0)` | Typed numeric weight in grams for range filtering |
| `availability_status` | `availability_status_enum` | `NOT NULL DEFAULT 'in_stock'` | `in_stock`, `out_of_stock`, `made_to_order` |
| `is_featured` | `boolean` | `NOT NULL DEFAULT false` | |
| `is_bestseller` | `boolean` | `NOT NULL DEFAULT false` | |
| `status` | `publication_status_enum` | `NOT NULL DEFAULT 'draft'` | `draft` or `published` |
| `is_archived` | `boolean` | `NOT NULL DEFAULT false` | Archive/restore support |
| `source_reference` | `text` | | Present for imported items |
| `import_job_id` | `uuid` | `REFERENCES import_jobs(id) ON DELETE SET NULL` | |
| `published_at` | `timestamptz` | | Set when published |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### 3.7 `product_translations`
| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `product_id` | `uuid` | `NOT NULL REFERENCES products(id) ON DELETE CASCADE` |
| `locale` | `text` | `NOT NULL CHECK (locale IN ('en', 'te'))` |
| `title` | `text` | `NOT NULL` |
| `description` | `text` | |
| `seo_title` | `text` | |
| `seo_description` | `text` | |
| `is_ai_draft` | `boolean` | `NOT NULL DEFAULT false` |
| `is_approved` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

*Constraint:* `UNIQUE (product_id, locale)`.

### 3.8 `product_media`
| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `product_id` | `uuid` | `NOT NULL REFERENCES products(id) ON DELETE CASCADE` |
| `media_id` | `uuid` | `NOT NULL REFERENCES media_library(id) ON DELETE RESTRICT` |
| `media_role` | `media_resource_type_enum` | `NOT NULL` |
| `is_primary` | `boolean` | `NOT NULL DEFAULT false` |
| `sort_order` | `integer` | `NOT NULL DEFAULT 0` |
| `alt_text_override_en` / `alt_text_override_te` | `text` | |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

*Constraints & Triggers:*
- `UNIQUE (product_id, media_id)`
- Composite FK: `FOREIGN KEY (media_id, media_role) REFERENCES media_library(id, resource_type) ON DELETE RESTRICT` (guarantees a video asset cannot be attached as `media_role = 'image'` to bypass the 1-video limit).
- Check constraint: `CHECK (NOT (media_role = 'video' AND is_primary = true))`.
- Partial unique index: `CREATE UNIQUE INDEX idx_product_single_primary_image ON product_media (product_id) WHERE is_primary = true AND media_role = 'image';`
- Partial unique index: `CREATE UNIQUE INDEX idx_product_single_video ON product_media (product_id) WHERE media_role = 'video';` (enforces max 1 optional video).
- `BEFORE INSERT OR UPDATE` trigger `fn_enforce_max_5_product_images()` raises an exception if count of `media_role = 'image'` for `product_id` exceeds `5`.

### 3.9 `product_collections`
- `product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE`
- `collection_id uuid NOT NULL REFERENCES collections(id) ON DELETE CASCADE`
- `sort_order integer NOT NULL DEFAULT 0`
- `PRIMARY KEY (product_id, collection_id)`

### 3.10 `attribute_definitions`, `category_attributes`, `product_attributes`
- **`attribute_definitions`:** `id`, `key` (`UNIQUE`, e.g. `karat`, `clarity`, `base_metal`, `plating`, `dimensions`), `label_en`, `label_te`, `data_type` (`attribute_data_type_enum`), `unit` (e.g. `g`, `ct`, `mm`), `allowed_values` (`jsonb`), `is_filterable` (`boolean`), `display_order` (`integer`).
- **`category_attributes`:** `category_id` (FK), `attribute_id` (FK), `is_required` (`boolean`), `display_order` (`integer`), `PRIMARY KEY (category_id, attribute_id)`.
- **`product_attributes`:** `id`, `product_id` (FK CASCADE), `attribute_id` (FK RESTRICT), `value_text` (`text`), `value_numeric` (`numeric(12,4)`), `value_boolean` (`boolean`), `unit` (`text`), `UNIQUE (product_id, attribute_id)` + check constraint ensuring at least one typed value matches usage.

### 3.11 `metal_rates`
- `id uuid PK`, `metal_type metal_type_enum NOT NULL`, `rate_inr numeric(10,2) NOT NULL CHECK (rate_inr > 0)`, `unit text NOT NULL DEFAULT 'per_gram'`, `recorded_at timestamptz NOT NULL DEFAULT now()`, `updated_by uuid REFERENCES profiles(id)`, `notes text`.
- Index: `(metal_type, recorded_at DESC)` for instant latest-rate lookup while keeping full historical audit trail.

### 3.12 `homepage_sections`
- `id uuid PK`, `section_key text NOT NULL UNIQUE`, `section_type homepage_section_type_enum NOT NULL`, `title_en text`, `title_te text`, `subtitle_en text`, `subtitle_te text`, `content_json jsonb NOT NULL DEFAULT '{}'::jsonb`, `media_id uuid REFERENCES media_library(id) ON DELETE SET NULL`, `display_order integer NOT NULL`, `is_enabled boolean NOT NULL DEFAULT true`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- *Relationship to the 16 Homepage Sections:* `homepage_section_type_enum` governs the **12** reorderable/toggleable CMS sections (Homepage Sections 3–14). Structural Sections 1 (Metal Rate Announcement Bar), 2 (Header/Nav), 15 (Footer), and 16 (Floating WhatsApp Button) are controlled by `metal_rates`, `navigation_items`, and `site_settings`.

### 3.13 `pages` & `page_translations`
- **`pages`:** `id uuid PK`, `slug text NOT NULL UNIQUE` (`about`, `services`, `contact`, `privacy-policy`, `terms`), `status publication_status_enum NOT NULL DEFAULT 'published'`, `updated_at timestamptz`.
- **`page_translations`:** `id uuid PK`, `page_id uuid FK CASCADE`, `locale text CHECK (locale IN ('en','te'))`, `title text NOT NULL`, `content_json jsonb NOT NULL`, `seo_title text`, `seo_description text`, `is_approved boolean NOT NULL DEFAULT true`, `UNIQUE (page_id, locale)`.

### 3.14 `navigation_items`
- `id uuid PK`, `location text NOT NULL CHECK (location IN ('header', 'mega_menu', 'footer'))`, `parent_id uuid REFERENCES navigation_items(id) ON DELETE CASCADE`, `label_en text NOT NULL`, `label_te text`, `href text NOT NULL`, `category_id uuid REFERENCES categories(id) ON DELETE SET NULL`, `image_media_id uuid REFERENCES media_library(id) ON DELETE SET NULL`, `display_order integer NOT NULL DEFAULT 0`, `is_enabled boolean NOT NULL DEFAULT true`, `updated_at timestamptz`.

### 3.15 `reviews`
- `id uuid PK`, `customer_name text`, `rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5)`, `review_text_en text NOT NULL`, `review_text_te text`, `source text NOT NULL` (e.g., `Google Review`, `In-Store`), `permission_verified boolean NOT NULL DEFAULT false`, `is_approved boolean NOT NULL DEFAULT false`, `reviewed_at date`, `display_order integer NOT NULL DEFAULT 0`, `created_at timestamptz`.

### 3.16 `site_settings`
- `id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1)` (singleton row)
- `business_name_en text NOT NULL`, `business_name_te text`, `logo_media_id uuid REFERENCES media_library(id)`, `whatsapp_number text NOT NULL`, `phone_display text`, `email text`, `address_en text`, `address_te text`, `business_hours_en text`, `business_hours_te text`, `google_maps_embed_url text`, `google_maps_link text`, `google_business_profile_url text`, `social_links_json jsonb NOT NULL DEFAULT '{}'::jsonb`, `floating_whatsapp_enabled boolean NOT NULL DEFAULT true`, `metal_rate_bar_enabled boolean NOT NULL DEFAULT true`, `default_seo_json jsonb NOT NULL DEFAULT '{}'::jsonb`, `updated_at timestamptz`.

### 3.17 `import_jobs`
- `id uuid PK`, `source_type import_source_type_enum NOT NULL`, `source_identifier text NOT NULL`, `status import_job_status_enum NOT NULL DEFAULT 'queued'`, `total_rows integer DEFAULT 0`, `imported_drafts integer DEFAULT 0`, `skipped_duplicates integer DEFAULT 0`, `failed_rows integer DEFAULT 0`, `report_json jsonb NOT NULL DEFAULT '{}'::jsonb`, `initiated_by uuid REFERENCES profiles(id)`, `created_at timestamptz`, `completed_at timestamptz`.

### 3.18 `audit_logs`
- `id uuid PK`, `actor_id uuid REFERENCES profiles(id)`, `action text NOT NULL`, `entity_type text NOT NULL`, `entity_id text`, `metadata_json jsonb NOT NULL DEFAULT '{}'::jsonb`, `ip_hash text`, `created_at timestamptz NOT NULL DEFAULT now()`.

### 3.19 `slug_redirects` *(Supporting Table — Section 30 URL Redirects)*
- `id uuid PK`, `entity_type text NOT NULL CHECK (entity_type IN ('product','category','collection'))`, `old_slug text NOT NULL`, `new_slug text NOT NULL`, `created_at timestamptz NOT NULL DEFAULT now()`, `UNIQUE (entity_type, old_slug)`.

---

## 4. Indexing Strategy (`REQ-PRF-001`, `REQ-SRC-001`..`004`)

- `idx_products_public_filter`: `(status, is_archived, material_id, category_id, availability_status, published_at DESC, id DESC)`
- `idx_products_featured_bestseller`: `(is_featured, is_bestseller) WHERE status = 'published' AND is_archived = false`
- `idx_products_purity_weight`: `(purity_code, weight_grams) WHERE status = 'published' AND is_archived = false`
- `idx_products_sku_trgm`: `GIN (sku gin_trgm_ops)`
- `idx_product_translations_search`: `GIN (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(description,'')))` + `GIN (title gin_trgm_ops)`
- `idx_audit_logs_created`: `(created_at DESC)`
- `idx_metal_rates_latest`: `(metal_type, recorded_at DESC)`

---

## 5. Triggers, Row-Level Security (RLS) & Column Protection (`REQ-SEC-001`)

### 5.1 Shared `updated_at` Trigger
Apply a shared `BEFORE UPDATE` trigger (`fn_set_updated_at()` setting `NEW.updated_at = now()`) to all mutable tables with an `updated_at` column (`profiles`, `materials`, `categories`, `collections`, `products`, `product_translations`, `homepage_sections`, `pages`, `page_translations`, `navigation_items`, `site_settings`).

### 5.2 Hardened Owner Verification Helper
RLS MUST be enabled on **all** 22 tables. Helper SQL function with hardened `search_path` and restricted execution:
```sql
CREATE OR REPLACE FUNCTION public.is_verified_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.is_owner = true
  )
  AND coalesce((auth.jwt() ->> 'aal') = 'aal2', false);
$$;

REVOKE ALL ON FUNCTION public.is_verified_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_verified_owner() TO authenticated;
```

### 5.3 Public Access Policies & Internal Column Protection
- **Public `SELECT` policies:**
  - `products`: `status = 'published' AND is_archived = false`
  - `product_translations`, `product_media`, `product_attributes`, `product_collections`: parent product is `published` and `is_archived = false`
  - `materials`, `categories`: `is_active = true`
  - `collections`, `pages`: `status = 'published'`
  - `reviews`: `is_approved = true AND permission_verified = true`
  - `homepage_sections`, `navigation_items`: `is_enabled = true`
  - `attribute_definitions`, `category_attributes`, `slug_redirects`, `site_settings`: public read allowed for non-sensitive display fields.
  - Sensitive admin-only tables (`profiles`, `import_jobs`, `audit_logs`) have **zero** `anon` table grants and **zero** public `SELECT` policies.
- **Prevent Public Exposure of Internal Columns:**
  - Do **not** expose internal administrative columns (`metal_rates.updated_by`, `metal_rates.notes`, `media_library.source_reference`, `media_library.usage_permission`, `products.source_reference`, `products.import_job_id`) to the `anon` role.
  - Enforce this at the PostgreSQL privilege layer (`REVOKE SELECT ON ... FROM anon;` paired with explicit column-level `GRANT SELECT (...) ON ... TO anon;` **or** public `WITH (security_invoker = true)` views such as `public_metal_rates` / `public_media_library` / `public_products` that project only safe display columns while respecting underlying RLS policies).
- **Admin `INSERT / UPDATE / DELETE` policies:** Restricted exclusively to `public.is_verified_owner()` (requires valid owner profile **and** `aal2` TOTP MFA session).
- **Safe Deletion:** `ON DELETE RESTRICT` on `materials`, `categories`, and `media_library` references in `product_media` prevents orphaned references or accidental cascade deletion of live media.
