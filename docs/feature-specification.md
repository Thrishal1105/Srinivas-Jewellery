# Feature Specification — Srinivas Jewellery & Works

**Requirement Coverage:** `REQ-NAV-*`, `REQ-HMP-*`, `REQ-CAT-*`, `REQ-SRC-*`, `REQ-PDP-*`, `REQ-WA-*`, `REQ-WSH-*`, `REQ-MET-*`, `REQ-I18N-*`, `REQ-REV-*`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 9–20, 23–24

---

## 1. Routing & Localization Structure

### 1.1 Supported Locales (`REQ-I18N-001`)
- `en`: English (**default language**).
- `te`: Telugu.
- **Admin Exception:** `/admin` and `/admin/*` are **English-only** (`REQ-ADM-001`) and excluded from `[locale]` routing.

> **[PROPOSED TECHNICAL DECISION — URL Prefix Policy]:** Public routes use explicit locale prefixes (`/en/...` and `/te/...`) via `next-intl` (`localePrefix: 'always'`), with root `/` issuing a permanent/clean redirect to `/en`. This guarantees unambiguous canonical URLs, `hreflang` alternates, and deterministic CDN caching.

### 1.2 Public & Admin Route Map (`REQ-NAV-001`, `REQ-NAV-002`)

| Page | Route Pattern | Indexing | Notes |
|---|---|---|---|
| Home | `/[locale]` | Index | Dynamic CMS sections + announcement metal rates |
| All Jewellery | `/[locale]/jewellery` | Index (base) | Full paginated catalogue + 7 filters + search |
| Material Listing | `/[locale]/jewellery/[material]` | Index (base) | Pre-filtered by `gold`, `silver`, `platinum`, `diamond`, `artificial` |
| Category Listing | `/[locale]/category/[slug]` | Index (base) | Dynamic category page |
| Product Details | `/[locale]/product/[slug]` | Index | Published non-archived only; returns HTTP 404 otherwise |
| Collections | `/[locale]/collections` | Index | All published collections |
| Collection Details | `/[locale]/collections/[slug]` | Index (base) | Products assigned to collection |
| Search | `/[locale]/search` | Noindex | Dedicated search results & filters |
| Wishlist | `/[locale]/wishlist` | Noindex | Reads browser `localStorage` IDs; reconciles live status |
| About Us | `/[locale]/about` | Index | Admin-managed bilingual page |
| Services | `/[locale]/services` | Index | Custom jewellery, repairs, services + WhatsApp CTA |
| Contact Us | `/[locale]/contact` | Index | Wanaparthy store address, hours, phone, Maps, WhatsApp |
| Privacy Policy | `/[locale]/privacy-policy` | Index | Admin-managed bilingual legal page |
| Terms & Conditions | `/[locale]/terms` | Index | Admin-managed bilingual legal page |
| Admin Panel | `/admin` (+ subroutes) | Disallowed / Noindex | Protected by Supabase Auth + TOTP MFA |

**404 & Redirect Handling:**
- Unknown `[locale]`, unknown material/category/collection/product slugs, or products with `status != 'published'` or `is_archived = true` MUST return **HTTP 404** (`notFound()`).
- Historical product slug changes recorded in `slug_redirects` MUST return **HTTP 301/308** to the active slug.

---

## 2. Header, Mega Menu & Navigation (`REQ-NAV-003`..`005`)

- **Header Elements:** Business logo, Home link, **Jewellery Mega Menu**, Collections link, About Us, Services, Contact Us, Search trigger/bar, Wishlist icon (with live item count badge hydrated client-side), English/Telugu switcher (`EN | తెలుగు`), and Mobile Navigation Drawer.
- **Mega Menu Behaviour:**
  - Triggered on hover/click/Enter/Space on desktop; accordion/nested drawer on mobile/tablet.
  - Displays jewellery types alongside admin-managed categories with **category thumbnail images** (`navigation_items` + `categories`).
  - **Keyboard & Focus:** `Tab` navigates triggers, `Enter`/`Space` opens/follows, `Escape` closes and returns focus to trigger, `Arrow` keys move cleanly within open panel, `aria-expanded` & `aria-controls` kept in sync.
- **Admin Control:** Labels (EN/TE), URLs, parent-child grouping, category images, visibility, and sort order are managed in Admin Navigation Management.

---

## 3. Homepage Sections (`REQ-HMP-001`..`004`)

The homepage renders up to **16 predefined CMS sections** in order. Sections 1, 2, 15, and 16 are structural/site-setting controlled; Sections 3–14 use predefined `section_type` records in `homepage_sections` that the admin can **edit, reorder, enable, or disable** (no arbitrary freeform drag-and-drop layout builder):

| # | Section | Control Mechanism | Functional Notes |
|---|---|---|---|
| 1 | Announcement Bar (Metal Rates) | `metal_rates` + `site_settings` | **Only place** metal rates appear publicly. Shows 22K Gold, 24K Gold, Silver (INR/gram) + explicit "Last updated: DD MMM YYYY, HH:MM IST" timestamp. |
| 2 | Header & Navigation | `navigation_items` + `site_settings` | Sticky/responsive header + mega menu. |
| 3 | Cinematic Hero Video / Banner | `homepage_sections` (`hero`) | Dark `#141210` backdrop; pre-rendered MP4/WebM with poster image; reduced-motion renders static hero image; bilingual headline & primary CTA. |
| 4 | Shop by Jewellery Type | `homepage_sections` (`jewellery_types`) | Cards for Gold, Silver, Platinum, Diamond, Artificial Jewellery linking to `/[locale]/jewellery/[material]`. |
| 5 | Shop by Category | `homepage_sections` (`categories_grid`) | Dynamic categories with curated images linking to `/[locale]/category/[slug]`. |
| 6 | New Arrivals | `homepage_sections` (`new_arrivals`) | Latest published products ordered by `created_at DESC` / `published_at DESC`. |
| 7 | Featured Collections | `homepage_sections` (`collections_showcase`) | Bridal, Traditional, Modern, Daily Wear, Festive, etc. |
| 8 | Promotional Jewellery Video | `homepage_sections` (`promo_video`) | Pre-rendered Remotion/Veo brand/craftsmanship video with poster, muted autoplay/click-to-play, accessible controls, reduced-motion fallback, and clear distinction from shop inventory if AI-generated. |
| 9 | Bestselling Products | `homepage_sections` (`bestsellers`) | Published products with `is_bestseller = true`. |
| 10 | Custom Jewellery & Repair Services | `homepage_sections` (`services_highlight`) | Highlights bespoke design & repair in Wanaparthy with direct WhatsApp enquiry CTA. |
| 11 | About the Business | `homepage_sections` (`about_teaser`) | Heritage & trust story linking to `/[locale]/about`. |
| 12 | Quality & Craftsmanship | `homepage_sections` (`craftsmanship`) | Purity/craftsmanship pillars (using owner-verified `22K (916) Gold` and BIS Hallmark wording per [docs/owner-decisions.md](./owner-decisions.md), strictly where applicable). |
| 13 | Genuine Customer Reviews | `homepage_sections` (`reviews`) | Admin-approved genuine reviews + external "Write/View Google Review" link. |
| 14 | Store Location & Google Maps | `homepage_sections` (`store_location`) | Wanaparthy address, phone, hours, embedded/linked Google Maps, directions CTA. |
| 15 | Footer & Social Links | `site_settings` + `navigation_items` | Dark luxury footer, quick links, contact info, social links, legal links. |
| 16 | Floating WhatsApp Button | `site_settings` | Persistent bottom-right accessible button opening general WhatsApp enquiry with GA4 tracking. |

---

## 4. Jewellery Classification & Product Model (`REQ-CAT-001`..`007`)

### 4.1 Jewellery Types (Materials) & Base Metal vs. Gemstone Rule
- Initial materials: **Gold**, **Silver**, **Platinum**, **Diamond**, **Artificial Jewellery**.
- **Base Metal vs. Gemstone Distinction:** A ring crafted in 18K Gold set with Diamonds may belong to primary material `Diamond` (or `Gold`) while storing `base_metal` (`18K Gold`) and `gemstone_type` (`Diamond`) in typed `product_attributes` so filters work accurately without conflating base metal and stone data.

### 4.2 Initial Categories (13 Dynamic Categories)
Necklaces, Chains, Earrings, Rings, Bangles, Bracelets, Anklets, Pendants, Mangalsutras, Nose Pins, Bridal Sets, Silver Ornaments, Fashion Jewellery (plus unlimited admin-created categories).

### 4.3 Initial Collections (7 Dynamic Collections)
Bridal, Traditional, Modern, Daily Wear, Festive, New Arrivals, Featured Collections (many-to-many assignment).

### 4.4 Dynamic Product Specifications
`attribute_definitions` + `category_attributes` drive the Admin form and PDP specification table per material/category:

| Jewellery Type | Core Dynamic Attributes (Examples) | Typing & Filter Rules |
|---|---|---|
| Gold | `karat` (e.g. `22K`, `18K`), `purity` (e.g. `916`, `750`), `weight_grams` (numeric, `g`), `dimensions` (text) | `purity` & `weight_grams` strictly typed for filtering |
| Silver | `purity` (e.g. `925`, `999`), `weight_grams` (numeric, `g`), `dimensions` | `purity` & `weight_grams` strictly typed |
| Platinum | `purity` (e.g. `950`), `weight_grams` (numeric, `g`), `dimensions` | `purity` & `weight_grams` strictly typed |
| Diamond | `carat` (numeric, `ct`), `cut`, `colour`, `clarity`, `base_metal`, `weight_grams` | `base_metal` & `carat` typed; avoids mixing stone carat with metal weight |
| Artificial | `material_composition`, `plating`, `dimensions`, `design_type` | `design_type` / `plating` standardized for display |

**Display Rules:**
- Optional specifications with null/empty values **MUST be hidden** on the public Product Details Page.
- Attributes exposed in search/filter facets (`purity`, `weight_grams`, `occasion`) must store validated normalized values and explicit units.

### 4.5 Availability & Publication Lifecycle
- **Availability (`availability_status`):** `in_stock` (*In Stock*), `out_of_stock` (*Out of Stock*), `made_to_order` (*Made to Order*). Out-of-stock products remain publicly visible with clear status styling and active WhatsApp enquiry ("Enquire for availability / custom order"). Exact stock quantities are **never** tracked or displayed.
- **Publication Workflow (`status` + `is_archived`):**
  - `draft`: Visible only inside Admin.
  - `preview`: Draft viewable by authenticated MFA Admin via preview mode/token (marked `noindex`).
  - `published` (`is_archived = false`): Publicly visible and indexable.
  - `archived` (`is_archived = true`): Hidden from public pages/APIs/sitemaps (returns 404); restorable by Admin.

---

## 5. Listing, Search, Filters & Pagination (`REQ-SRC-001`..`004`)

### 5.1 Search Capabilities
- Server-side search matching across:
  - English & Telugu product title (`product_translations.title`)
  - SKU (`products.sku` — exact/prefix boosted)
  - Category name (`categories.name_en` / `name_te`)
  - Material name (`materials.name_en` / `name_te`)
  - English & Telugu descriptions (`product_translations.description`)

### 5.2 Filters (All Reflected in URL Query Params)
1. `material` (slug, e.g., `gold`)
2. `category` (slug, e.g., `necklaces`)
3. `purity` (normalized values, e.g., `22K`, `18K`, `925`, `950`)
4. `weightMin` / `weightMax` (numeric grams range)
5. `occasion` (standardized enum/slug, e.g., `bridal`, `festive`, `daily-wear`, `gifting`)
6. `collection` (slug)
7. `availability` (`in_stock`, `out_of_stock`, `made_to_order`)

### 5.3 Sorting Options `[PROPOSED]`
- `newest` (`published_at DESC, id DESC`) — default
- `featured` (`is_featured DESC, published_at DESC, id DESC`)
- `name_asc` (`title ASC, id ASC`)
- **Prohibited:** Price sorting or price range filtering MUST NOT be implemented.

### 5.4 Server-Side `Load More` Pagination
- Page size `[PROPOSED]`: **24 products per request** (divisible by 2, 3, and 4 column grids).
- Deterministic tie-breaker ordering (`..., id DESC`) prevents duplicate or skipped items when loading more.
- Clicking **Load More** fetches the next slice from `GET /api/products` or `GET /api/search`, appends cards smoothly, updates visible count (`Showing 24 of 118 pieces`), and disables/hides when `hasMore === false`.
- **States:** Shimmer loading skeletons during fetch, helpful empty state with "Clear filters" CTA when 0 results match, and retryable error state if network fails.

---

## 6. Product Details Page (`REQ-PDP-001`)

- **Gallery:** Primary image + up to 4 additional images (1–5 total), thumbnail selector, responsive zoom (hover/click lens on desktop, pinch/tap modal on mobile), plus optional 1 product video (`poster` + accessible controls).
- **Information Hierarchy:** Breadcrumb (`Home > Material > Category > Product`), Title, SKU badge, Availability badge, Material & Category links, **"Price on Enquiry"** notice (no monetary amount), primary **Enquire on WhatsApp** CTA, **Save to Wishlist** toggle, Share button (Web Share API + copy link fallback), Description, Dynamic Specifications table (non-empty only), and **Related Products** grid (up to 4 published items from same category/collection).

---

## 7. WhatsApp Integration (`REQ-WA-001`, `REQ-WA-002`)

- **Configurable Number:** Stored in `site_settings.whatsapp_number` (E.164 digits without `+`, e.g., `91XXXXXXXXXX`), editable in Admin Business Settings.
- **URL Format:** `https://wa.me/<number>?text=<encodeURIComponent(message)>` (works universally on iOS, Android, and Desktop WhatsApp Web).
- **Product Enquiry Template:**
  ```text
  Hello, I am interested in this jewellery product.

  Product: {Product Title}
  SKU: {SKU}
  Product Link: {Canonical Product URL}

  Please share the price and availability.

  Thank you.
  ```
- **General & Custom/Repair Templates:**
  - General: `"Hello, I would like to enquire about jewellery at Srinivas Jewellery & Works, Wanaparthy."`
  - Custom/Repair: `"Hello, I would like to enquire about custom jewellery design or jewellery repair services."`
- **Analytics:** Every WhatsApp CTA click dispatches a GA4 `whatsapp_click` event (`enquiry_type`, `item_id`, `source_page`, `locale`). Note: click tracking measures intent, not confirmed sales.

### 7.1 Standardized GA4 Events (`REQ-ANA-001`)
All 8 confirmed analytics events from `source-requirements.md` Section 31 MUST use these canonical names with **zero PII** and **zero price/currency** parameters:

| Event Name | Trigger | Required Parameters |
|---|---|---|
| `page_view` | Route navigation | `{ page_path, page_title, locale }` |
| `view_item` | Product Details Page view | `{ item_id (SKU), item_name, material_slug, category_slug, locale }` |
| `view_category` | Category listing view | `{ category_slug, category_name, locale }` |
| `view_collection` | Collection details view | `{ collection_slug, collection_name, locale }` |
| `search` | Search submission / filter search | `{ search_term, results_count, locale }` |
| `add_to_wishlist` | Product added to wishlist | `{ item_id (SKU), item_name, material_slug, category_slug, locale }` |
| `whatsapp_click` | Any WhatsApp CTA click | `{ enquiry_type ('product' \| 'general' \| 'custom_repair'), item_id (optional SKU), source_page, locale }` |
| `language_switch` | `en` <-> `te` switcher click | `{ from_locale, to_locale, page_path }` |

---

## 8. Browser Wishlist (`REQ-WSH-001`)

- **Storage Key `[PROPOSED]`:** `sjw_wishlist_v1` in `window.localStorage` storing an array of `{ productId, slug, addedAt }`.
- **Constraints:** Zero customer accounts; zero wishlist tables in PostgreSQL; explicitly device- and browser-specific.
- **Wishlist Page (`/[locale]/wishlist`):**
  1. Reads stored `productId`s on client mount.
  2. Queries `GET /api/products?ids=<uuid1,uuid2,...>&locale=<locale>` (chunking into batches of `<= 50` UUIDs per request if the local wishlist exceeds 50 items, and merging batch responses).
  3. Renders live cards (localized to current `en`/`te` locale) with "Enquire on WhatsApp" and "Remove" actions.
  4. **Safe Reconciliation:** If a saved `productId` was archived, unpublished, or deleted, renders a graceful "This piece is currently unavailable" notice with a one-click "Remove from wishlist" action rather than failing or leaking unpublished details.

---

## 9. Manual Metal Rates (`REQ-MET-001`)

- **Supported Metals:** `gold_22k`, `gold_24k`, `silver`.
- **Storage & Validation:** Stored in INR (`numeric(10,2)` > 0) with explicit unit (`per_gram` `[PROPOSED]` default), `recorded_at` timestamp, and `updated_by` admin ID. Updates append a new historical record rather than overwriting history.
- **Public Display Rules:**
  - Displayed **exclusively** in Homepage Section 1 (Announcement Bar).
  - Always displays the `recorded_at` timestamp (e.g., *"Rates updated: 14 Dec 2026, 10:30 AM"*) and a subtle disclaimer (*"Indicative store rates; confirm via WhatsApp"*) so stale rates are never presented as live market feeds.

---

## 10. Multilingual & AI Translation Policy (`REQ-I18N-001`..`003`)

- **Static UI:** `src/messages/en.json` and `src/messages/te.json` via `next-intl` covering navigation, buttons, filters, validation messages, empty states, and footer labels.
- **Dynamic Content:** `product_translations`, `page_translations`, and bilingual columns on `categories`, `collections`, `materials`, `homepage_sections`, and `navigation_items`.
- **Admin AI Translation Workflow:**
  1. Admin authors English fields.
  2. Admin clicks **"Generate Telugu Draft"**.
  3. Server calls `POST /api/admin/translate` -> Gemini API (with jewellery domain glossary prompt).
  4. Draft populates Telugu form inputs for human review and manual editing.
  5. Admin saves approved bilingual record to Supabase.
  6. If Gemini fails/times out/hits quota, UI shows a non-blocking warning and allows manual Telugu entry.
- **Missing Telugu Content Fallback Policy:**
  - If a published product/page has `is_translation_approved = false` or empty Telugu text when visited on `/te/...`, display the English content accompanied by a subtle localized banner (*"ఈ ఉత్పత్తి వివరాలు ప్రస్తుతం ఆంగ్లంలో అందుబాటులో ఉన్నాయి"* / *"Details currently shown in English"*) rather than blank cards.
  - **SEO Safeguard:** Pages falling back to untranslated English on `/te/...` MUST set `robots: noindex, follow`, and **both** `/en/...` and `/te/...` (plus `sitemap.xml`) MUST omit the `hreflang="te"` alternate link for that specific URL until Telugu content is approved, preventing conflicting `hreflang` signals pointing to `noindex` pages.

---

## 11. Customer Reviews (`REQ-REV-001`)

- Displays admin-curated, genuinely received reviews (`reviews` table where `is_approved = true` and `permission_verified = true`) with customer display name (only where permitted), star rating (1–5), review text (EN/TE), and source label (e.g., *Google Review*, *In-Store Feedback*).
- Includes a prominent **"Review Us on Google"** link pointing to the verified Google Business Profile URL from `site_settings`.
- **Prohibited:** No public review submission form; zero fabricated reviews or aggregate ratings.
