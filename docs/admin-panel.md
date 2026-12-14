# Admin Panel Specification — Srinivasa Jewellery & Works

**Requirement Coverage:** `REQ-ADM-001`..`002`, `REQ-MET-001`, `REQ-IMP-001`..`002`, `REQ-REV-001`, `REQ-SEC-001`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 18–22, 24, 29

---

## 1. Admin Access & UX Principles

- **Single Authorized Owner (`REQ-ADM-001`):** Only one business-owner account exists (`profiles.is_owner = true`). Public sign-up is disabled in Supabase Auth.
- **Mandatory TOTP MFA:** Every `/admin` route (except `/admin/login`, `/admin/forgot-password`, and `/admin/mfa-verify`) requires `auth.uid()` + owner verification + `aal2` MFA session.
- **Language:** Strictly **English-only** across all admin navigation, forms, tables, and reports.
- **Responsive Design:** Collapsible sidebar drawer on mobile/tablet; full multi-column workspace on desktop (`375px` to `1440px+`).
- **Zero Public Indexing:** `/admin` emits `X-Robots-Tag: noindex, nofollow` and is blocked in `robots.txt`.

---

## 2. All 20 Admin Modules (Section 18)

| # | Module | Route (`[PROPOSED]`) | Core Capabilities & Acceptance Criteria |
|---|---|---|---|
| 1 | **Dashboard** | `/admin` | Shows inventory cards (Total, Published, Draft, In Stock, Out of Stock, Made to Order, Categories, Collections), GA4 metrics (Visitors, Popular Products, WhatsApp Clicks), and Recent Activity Logs. |
| 2 | **Product Management** | `/admin/products` | Search/filter/sort products; create/edit form with dynamic specs driven by selected Material & Category; upload/reorder 1–5 images & 0–1 video; select primary image; **Generate Telugu Draft** (Gemini) + manual edit; **Preview** unpublished draft; **Publish**, **Archive**, **Restore**; bulk status/collection updates. |
| 3 | **Material Management** | `/admin/materials` | Manage Gold, Silver, Platinum, Diamond, Artificial Jewellery labels (EN/TE), cover images, display order, active toggle. |
| 4 | **Category Management** | `/admin/categories` | Create/edit/reorder categories; upload mega-menu category thumbnail; bind dynamic `attribute_definitions` to categories. |
| 5 | **Collection Management** | `/admin/collections` | Create/edit collections, banners, promotional videos, featured toggle, publish status, product assignments. |
| 6 | **Media Library** | `/admin/media` | Browse Cloudinary assets in `media_library`, preview images/videos, edit alt text (EN/TE) & source/permission tags, reuse across products/sections, **Safe Delete** (blocks deletion if asset is referenced by any product/category/section). |
| 7 | **Homepage Management** | `/admin/homepage` | Edit content, reorder (`up/down` or drag handle), and enable/disable predefined `homepage_sections` (Sections 3–14). No freeform page builder. |
| 8 | **Page Management** | `/admin/pages` | Edit bilingual content & SEO for About Us, Services, Contact Us, Privacy Policy, and Terms & Conditions. |
| 9 | **Navigation Management** | `/admin/navigation` | Manage header & footer labels (EN/TE), URLs, mega-menu category images, nesting, and ordering. |
| 10 | **Translation Management** | `/admin/translations` | Overview of missing/unapproved Telugu translations across products/categories/collections/pages with quick-edit & AI draft triggers. |
| 11 | **Metal Rate Management** | `/admin/metal-rates` | Update 22K Gold, 24K Gold, and Silver rates (INR, explicit unit `per_gram`, numeric > 0 check); displays current timestamp & historical rate log table. |
| 12 | **Customer Review Management** | `/admin/reviews` | Add/edit/approve/hide genuine customer reviews (`source` & `permission_verified` checkbox required) and configure Google Review link. |
| 13 | **Bulk Product Import** | `/admin/imports/bulk` | Upload `.csv`/`.xlsx` template, validate columns/types/SKUs, preview validation & duplicate report, execute import into `draft` status, download error report. |
| 14 | **Authorized Data Importer** | `/admin/imports/external` | Run/monitor imports strictly from pre-approved, permission-verified source URLs; enforces SSRF/rate-limit rules; imports strictly as `draft`; displays `import_jobs` report. |
| 15 | **Analytics** | `/admin/analytics` | Server-side GA4 Data API dashboard: traffic overview, top products, top categories, search terms, WhatsApp clicks, language split (`en` vs `te`). |
| 16 | **SEO Management** | `/admin/seo` | Audit missing meta titles/descriptions/alt text, manage `slug_redirects`, verify sitemap/JSON-LD readiness. |
| 17 | **Business Settings** | `/admin/settings` | Manage business name, logo, WhatsApp number, Wanaparthy address, phone, hours, Google Maps URL/embed, Google Business Profile link, social links, announcement bar & floating WhatsApp toggles. |
| 18 | **Admin Security** | `/admin/security` | TOTP MFA enrollment/QR/recovery verification, password update, active session logout, security status summary. |
| 19 | **Activity Logs** | `/admin/logs` | Searchable read-only view of `audit_logs` (who/when/action/entity/metadata). |
| 20 | **Backup & Recovery** | `/admin/backups` | Displays backup schedule policy, last recorded backup/drill metadata, and step-by-step owner recovery documentation. |

---

## 3. Critical Admin Workflows

### 3.1 Product Draft -> Preview -> Publish -> Archive -> Restore
1. New or imported products default to `status = 'draft'`, `is_archived = false`.
2. Clicking **Preview** opens `/[locale]/product/[slug]?preview=1` (typically `/en/product/[slug]?preview=1`), bypassing `unstable_cache` / static caches and running server-side owner + `aal2` MFA verification. Any unauthenticated, non-owner, or `aal1` request immediately returns **HTTP 404** (`notFound()`), while authorized previews render a visible `"ADMIN PREVIEW — NOT PUBLISHED"` banner with `<meta name="robots" content="noindex, nofollow" />` and `X-Robots-Tag: noindex, nofollow`.
3. Clicking **Publish** validates required English title, material, category, SKU, slug, and >= 1 image, sets `status = 'published'`, records `audit_logs`, and revalidates public cache tags.
4. **Archive** sets `is_archived = true, status = 'draft'` (product immediately returns 404 publicly). **Restore** clears `is_archived = false` (restoring to `draft` for safe review before re-publishing).

### 3.2 Bulk & External Import Approval Gate (`REQ-IMP-001`)
- No import pathway may write `status = 'published'`.
- Duplicate SKUs are detected against `products.sku` before insert and reported in `import_jobs.report_json` (`skipped_duplicates`).
- Admin must manually review imported drafts, verify/add Telugu translations & media permissions, and publish individually or via explicit reviewed batch approval.
