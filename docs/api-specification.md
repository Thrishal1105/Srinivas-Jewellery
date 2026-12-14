# API Specification — Srinivasa Jewellery & Works

**Requirement Coverage:** `REQ-SRC-001`..`004`, `REQ-ADM-001`..`002`, `REQ-MET-001`, `REQ-I18N-002`, `REQ-IMP-001`..`002`, `REQ-MED-001`, `REQ-SEC-001`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Section 28

> **[PROPOSED TECHNICAL DECISION]:** The 17 REST endpoints below refine Section 28. Additional fine-grained admin CRUD mutations may use authenticated Next.js Server Actions sharing the exact same `src/server/services/*` validation, MFA authorization, and audit-logging layers.

---

## 1. Global API Conventions

1. **Zero Price Exposure (`REQ-BUS-003`):** Public responses MUST NEVER include price fields or estimates.
2. **Server Component Rule:** Server Components invoke `src/server/services/*` directly instead of calling `/api/*` via `fetch`.
3. **Validation:** Every query param and JSON body is parsed with **Zod** (`400 Bad Request` or `422 Unprocessable Entity` with structured field errors on failure).
4. **Admin Authorization Guard:** Every `/api/admin/*` route and Admin Server Action verifies:
   - Active Supabase Auth session (`401 Unauthorized` if missing).
   - `profiles.is_owner === true` (`403 Forbidden` if not owner).
   - `aal === 'aal2'` TOTP MFA verified (`403 Forbidden` with `code: 'MFA_REQUIRED'` otherwise).
5. **Standard Error Envelope:**
   ```json
   {
     "error": {
       "code": "VALIDATION_ERROR",
       "message": "Human-readable safe error message",
       "details": {}
     }
   }
   ```
   Stack traces and raw SQL/provider secrets are never returned.

---

## 2. Public Endpoints

### 2.1 `GET /api/products`
Paginated published catalogue listing supporting `Load More` and multi-facet filtering.
- **Query Params (Zod):**
  - `locale`: `'en' | 'te'` (default `'en'`)
  - `ids`: optional comma-separated UUID list (`max 50` unique valid UUIDs per request) used by `/[locale]/wishlist` batch reconciliation; invalid UUIDs or `> 50` IDs return `400 Bad Request`. When `ids` is supplied, returns matching published, non-archived items regardless of page size (up to 50) without exposing draft/archived records.
  - `material`: optional slug
  - `category`: optional slug
  - `collection`: optional slug
  - `purity`: optional normalized string
  - `weightMin` / `weightMax`: optional positive number
  - `occasion`: optional string
  - `availability`: optional `'in_stock' | 'out_of_stock' | 'made_to_order'`
  - `sort`: `'newest' | 'featured' | 'name_asc'` (default `'newest'`; price sorting rejected)
  - `page`: integer `>= 1` (default `1`)
  - `limit`: integer `1..48` (default `24`)
- **Response (`200 OK`):**
  ```json
  {
    "items": [
      {
        "id": "uuid",
        "sku": "SJW-GLD-001",
        "slug": "temple-lakshmi-necklace",
        "title": "Temple Lakshmi Gold Necklace",
        "material": { "slug": "gold", "name": "Gold" },
        "category": { "slug": "necklaces", "name": "Necklaces" },
        "availabilityStatus": "in_stock",
        "purityCode": "22K",
        "weightGrams": 42.5,
        "primaryImage": { "url": "https://res.cloudinary.com/...", "alt": "..." },
        "isFeatured": true,
        "isBestseller": false,
        "translationFallback": false
      }
    ],
    "pagination": { "page": 1, "limit": 24, "total": 118, "hasMore": true }
  }
  ```
- **Caching:** `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`

### 2.2 `GET /api/products/[slug]`
Returns full public details for a single published, non-archived product.
- **Query Params:** `locale` (`'en' | 'te'`).
- **Responses:**
  - `200 OK`: Product details, 1–5 images, optional video, non-empty dynamic specs, collections, SEO fields, related products (max 4).
  - `404 Not Found`: Missing, draft, or archived product.

### 2.2.1 Admin Product Preview Contract (`/[locale]/product/[slug]?preview=1`)
Unpublished (`draft`) and archived product previews use the Server Component route `/[locale]/product/[slug]?preview=1` (never a public unauthenticated API bypass):
- **Cache Bypass:** When `preview=1` is present, the page opts out of `unstable_cache` / static caching (`connection()`, `no-store`).
- **Server-Side Authorization:** Verifies active Supabase session + `profiles.is_owner === true` + `aal === 'aal2'` (TOTP MFA).
- **Unauthorized Response:** Any unauthenticated, non-owner, or `aal1` request for an unpublished/archived product immediately returns **HTTP `404` (`notFound()`)** so draft slug existence is never disclosed.
- **SEO Guard:** Authorized preview responses emit `<meta name="robots" content="noindex, nofollow" />` and `X-Robots-Tag: noindex, nofollow`.

### 2.3 `GET /api/search`
Full-text & SKU-boosted search combined with optional filters and `Load More` pagination.
- **Query Params:** `q` (trimmed, 1–100 chars) + same filter/sort/pagination params as `/api/products`.
- **Rate Limit:** 60 requests / minute / IP.

### 2.4 `GET /api/categories`
Returns active categories with localized names, slugs, mega menu thumbnail URLs, and product counts.

### 2.5 `GET /api/collections`
Returns published collections with localized names, slugs, banner URLs, and featured flags.

### 2.6 `GET /api/metal-rates`
Returns the latest manual `gold_22k`, `gold_24k`, and `silver` rates in INR/unit with `recordedAt` timestamp for the homepage announcement bar.

---

## 3. Protected Admin Endpoints (`/api/admin/*`)

All endpoints below require `Owner + TOTP MFA (aal2)` and write an `audit_logs` entry on mutation.

| Method | Endpoint | Purpose & Contract | Revalidation |
|---|---|---|---|
| `POST` | `/api/admin/products` | Creates product (`draft` or `published`), bilingual translations, attributes, collections, and 1–5 images + 0–1 video. Validates unique SKU & slug. Returns `201`. | If published: `revalidateTag('catalogue')` |
| `PATCH` | `/api/admin/products/[id]` | Partial update of product, translations, media order/primary flag, status (`draft`/`published`), or restore (`is_archived=false`). Records `slug_redirects` if published slug changes. | `revalidateTag('catalogue')`, `product:<slug>` |
| `DELETE` | `/api/admin/products/[id]` | Soft-archives product (`is_archived=true`, `status='draft'`). Hard delete prohibited if referenced or restricted unless explicit archive cleanup. | `revalidateTag('catalogue')`, `product:<slug>` |
| `POST` | `/api/admin/media/sign` | Validates requested upload (`resource_type`, `file_size <= limit`, `mime_type`, folder) and returns short-lived Cloudinary signed upload signature & params. Rate limit: 30/min. | None |
| `POST` | `/api/admin/import` | Validates CSV/Excel file or allowlisted external source URL (SSRF-checked), creates `import_jobs` row, runs/queues controlled import, saves imported rows strictly as `draft`. Returns `202` with `jobId`. | None (drafts only) |
| `GET` | `/api/admin/import/[id]` | Polls `import_jobs` progress, counts (`imported_drafts`, `skipped_duplicates`, `failed_rows`), and downloadable row-level error report. | None |
| `POST` | `/api/admin/translate` | Accepts `{ titleEn, descriptionEn, seoTitleEn, seoDescriptionEn }` (rate limit: 20/min), calls Gemini API server-side, returns Telugu draft JSON without auto-publishing. Graceful `503` on upstream error. | None |
| `PATCH` | `/api/admin/homepage` | Updates/reorders/toggles predefined `homepage_sections` rows transactionally. | `revalidateTag('homepage')` |
| `POST` | `/api/admin/metal-rates` | Inserts new `gold_22k`, `gold_24k`, `silver` rate rows (`> 0`, INR, explicit unit, timestamp). | `revalidateTag('metal-rates')` |
| `PATCH` | `/api/admin/settings` | Updates singleton `site_settings` (WhatsApp number, Wanaparthy address, hours, logo, social links, bar toggles). | `revalidateTag('site-settings')` |
| `GET` | `/api/admin/analytics` | Queries server-side GA4 Data API (cached briefly e.g. 5 min in memory/fetch) + DB inventory counts (`total`, `published`, `draft`, `in_stock`, `out_of_stock`, `made_to_order`, `categories`, `collections`). | None |

---

## 4. Supporting Admin Server Actions (Phase 4)

To avoid boilerplate REST endpoints for standard CMS tables, the following operations use authenticated, Zod-validated Server Actions in `src/server/actions/`:
- `materialsActions`: create/update/reorder materials
- `categoriesActions`: create/update/reorder categories & attribute bindings
- `collectionsActions`: create/update/assign collections
- `pagesActions`: update `about`, `services`, `contact`, `privacy-policy`, `terms` bilingual content
- `navigationActions`: manage header/mega-menu/footer links and category thumbnails
- `mediaActions`: register `media_library` metadata post-upload; safe-delete check against `product_media`, `categories`, `collections`, `homepage_sections`
- `reviewsActions`: create/approve/hide genuine reviews with permission metadata
- `seoActions`: manage `slug_redirects` and per-entity SEO fields
