# SEO Strategy — Srinivas Jewellery & Works

**Requirement Coverage:** `REQ-SEO-001`, `REQ-I18N-003`, `REQ-BUS-003`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 20, 30; [docs/owner-decisions.md](./owner-decisions.md)

---

## 1. Bilingual Technical SEO Architecture

- **Explicit Locale Routes (`[PROPOSED]`):** `/en/...` (English) and `/te/...` (Telugu); root `/` redirects to `/en`.
- **Dynamic Metadata (`generateMetadata`):** Every public route outputs localized `<title>`, `<meta name="description">`, `openGraph`, and `twitter` metadata.
- **Canonical & `hreflang` Tags:**
  - Every indexable page declares `<link rel="canonical" href="https://.../en/..." />` (or `/te/...`).
  - When both `en` and approved `te` content exist, declares `<link rel="alternate" hreflang="en" ... />`, `<link rel="alternate" hreflang="te" ... />`, and `<link rel="alternate" hreflang="x-default" ... />` pointing to the `/en` URL.
- **Missing Telugu Safeguard & `hreflang` Symmetry (`REQ-I18N-003`):** If a product or page on `/te/...` lacks approved Telugu translation (`is_approved = false` or empty Telugu content) and displays English fallback content, emit `<meta name="robots" content="noindex, follow" />` on the `/te` fallback page, and **both** `/en/...` and `/te/...` pages (as well as `sitemap.xml`) MUST omit the `<link rel="alternate" hreflang="te" ... />` tag for that specific URL until Telugu content is approved (retaining only `hreflang="en"` and `hreflang="x-default"`). This guarantees `hreflang` never points to a `noindex` URL.
- **Admin & Utility Exclusion:** `/admin/**`, `/api/**`, `/[locale]/wishlist`, `/[locale]/search`, and `?preview=1` routes emit `noindex, nofollow` and are excluded from `sitemap.xml`.

---

## 2. Dynamic `sitemap.xml`, `robots.txt` & URL Hygiene

- **Dynamic Sitemap (`src/app/sitemap.ts`):** Queries Supabase for all `published`, non-archived products, active categories, published collections, materials, and published pages in `en` (and approved `te` translations), emitting `<url>`, `<lastmod>`, and `<xhtml:link rel="alternate" hreflang="..." />`.
- **Robots (`src/app/robots.ts`):** Allows `/` public browsing; disallows `/admin`, `/api/`, `/*/search`, `/*/wishlist`.
- **Duplicate Filtered URL Handling:** Filter/sort query variants (`?purity=22K&weightMin=10&sort=name_asc`) set canonical URL to the clean base listing path (`/en/jewellery/gold` or `/en/category/necklaces`) and `robots: noindex, follow` to prevent crawl-budget waste.
- **Slug Change Redirects:** Updating a published product's slug inserts an entry in `slug_redirects` so `src/app/[locale]/product/[slug]/page.tsx` returns HTTP `301`/`308` to the new canonical slug.

---

## 3. Structured Data (JSON-LD)

> **Strict Truthfulness & Zero-Price Rule:** Never emit `offers`, `price`, `priceCurrency`, or fabricated `aggregateRating`/`review` fields. Hidden-price products intentionally omit `Offer` pricing, meaning Google Shopping price rich snippets will not apply.

1. **`JewelryStore` + `Organization` (Homepage & Contact):** Verified business name, Wanaparthy address (`PostalAddress`), telephone, opening hours (`openingHoursSpecification`), Google Maps URL, logo, and social `sameAs` links sourced from `site_settings`.
2. **`Product` (PDP):** `name`, `sku`, `image` array (up to 5 Cloudinary URLs), `description`, `material`, `brand` (`Srinivas Jewellery & Works`), and `url`. No `offers.price`.
3. **`BreadcrumbList`:** Emitted on Material, Category, Collection, and Product Detail pages matching visible breadcrumb trails.

---

## 4. Wanaparthy Local SEO & Search Console

> **[PROPOSED KEYWORD TARGETS]:** The keyword themes below are proposed local SEO targets (not verified search-volume research) to guide bilingual copywriting and metadata once verified business details are supplied.

- **Target Local Themes (EN & TE):**
  - Jewellery shop in Wanaparthy / వనపర్తిలో ఆభరణాల దుకాణం
  - Gold jewellery in Wanaparthy / వనపర్తిలో బంగారు ఆభరణాలు
  - Silver anklets in Wanaparthy / వనపర్తిలో వెండి పట్టీలు
  - Custom gold jewellery & jewellery repair in Wanaparthy
- **Local Signals:**
  - Exact NAP (Name, Address, Phone) consistency across Footer, Contact Page, JSON-LD, and Google Business Profile.
  - Google Maps embed + "Get Directions" link on Homepage & Contact page.
  - Google Search Console domain verification, sitemap submission, and post-launch indexing check in Phase 7.
