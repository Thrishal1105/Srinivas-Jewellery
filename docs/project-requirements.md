# Project Requirements Specification — Srinivas Jewellery & Works

**Document Version:** 1.1  
**Source of Truth:** [docs/source-requirements.md](./source-requirements.md), [docs/owner-decisions.md](./owner-decisions.md), and [AGENTS.md](../AGENTS.md)  
**Project:** Srinivas Jewellery & Works (Wanaparthy, Telangana, India)  
**Agency:** AutomateZero  

---

## 1. Classification Legend

To prevent ambiguity between business mandates and engineering defaults, every specification item in this documentation suite is classified into one of three categories:

| Tag | Meaning | Change Policy |
|---|---|---|
| **[CONFIRMED]** | Explicitly approved business requirement from `source-requirements.md` Sections 1–6 or `AGENTS.md`. | Cannot be silently altered; requires explicit owner approval. |
| **[PROPOSED]** | Recommended technical stack, schema, endpoint, palette, or numeric target refined during Phase 0. | May be adjusted during implementation with documented rationale. |
| **[UNRESOLVED]** | External asset, business detail, account, or decision listed in `source-requirements.md` Section 44 awaiting owner input. | Must use clearly marked placeholders in dev/staging; blocks production release until resolved. |

---

## 2. Master Requirement Registry & Traceability

### 2.1 Business & Scope (`REQ-BUS`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-BUS-001` | Sec 1–4 | [CONFIRMED] | Build a dynamic jewellery catalogue and WhatsApp enquiry platform for Srinivas Jewellery & Works, Wanaparthy. | Public catalogue browsable on web; zero cart, checkout, or payment endpoints exist. | Phase 2–3 |
| `REQ-BUS-002` | Sec 4 | [CONFIRMED] | Support 100–500 initial products across Gold, Silver, Platinum, Diamond, and Artificial Jewellery. | Catalogue supports >= 500 active products with server-side pagination and < 500ms API p95. | Phase 3, 6 |
| `REQ-BUS-003` | Sec 4, 15 | [CONFIRMED] | Hide all product prices everywhere. | Zero price fields in public UI, HTML, API JSON responses, or JSON-LD structured data. | Phase 2–6 |
| `REQ-BUS-004` | Sec 4, 43 | [CONFIRMED] | No customer registration, accounts, carts, checkout, or online payments. | No customer auth tables/routes or payment SDKs exist in codebase. | All |
| `REQ-BUS-005` | Sec 6, 43 | [CONFIRMED] | Build only for currently approved requirements; avoid speculative features. | Every implemented route and table traces to an approved `REQ-*` ID. | All |
| `REQ-BUS-006` | Sec 44 | [CONFIRMED] | Never fabricate business data, inventory, certifications, or customer reviews. | All dev samples visibly marked; production checklist verifies 100% owner-supplied data. | Phase 2, 7 |
| `REQ-BUS-007` | Sec 7, 21 | [CONFIRMED] | Use reference sites (Lalithaa Jewellery, CBJ Gold, platinum sites) strictly as inspiration; do not copy proprietary assets or scrape without permission. | Zero third-party copyrighted images, branding, or unauthorized scraped text in repo or DB. | Phase 2, 5, 7 |

### 2.2 Design, UX & Accessibility (`REQ-DES`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-DES-001` | Sec 4, 8 | [CONFIRMED] | Mixed dark cinematic hero and light ivory product catalogue aesthetic. | Homepage hero renders dark theme; product listing/catalogue surfaces render light ivory theme. | Phase 2 |
| `REQ-DES-002` | Sec 8 | [PROPOSED] | Brand colour tokens: `#141210` (Black), `#C5A059` (Gold), `#FAF7F0` (Ivory), `#722F37` (Maroon), `#FFFFFF` (White). | Tokens defined in CSS/Tailwind config; subject to refinement once final branding is supplied. | Phase 1–2 |
| `REQ-DES-003` | Sec 8 | [PROPOSED] | Typography: `Playfair Display`/`Cormorant Garamond` (EN headings), `Inter` (EN body), `Noto Sans Telugu` (TE). | Fonts loaded via `next/font` with zero layout shift (`CLS <= 0.1`) and legible Telugu glyphs. | Phase 1–2 |
| `REQ-DES-004` | Sec 8 | [CONFIRMED] | Responsive design across mobile, tablet, and desktop. | Playwright visual/layout checks pass at 375px, 768px, and 1440px with zero horizontal overflow. | Phase 2, 6 |
| `REQ-DES-005` | Sec 8 | [CONFIRMED] | Lightweight Motion/CSS animations respecting reduced-motion preferences. | Animations honor `prefers-reduced-motion: reduce`; no animation blocks interaction or fails CLS. | Phase 2, 6 |
| `REQ-DES-006` | Sec 8 | [CONFIRMED] | Target WCAG 2.2 AA accessibility compliance. | `axe-core` reports 0 critical/serious violations; keyboard-only navigation works end-to-end. | Phase 2, 6 |

### 2.3 Navigation & Public Pages (`REQ-NAV`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-NAV-001` | Sec 9 | [CONFIRMED] | Implement all 14 bilingual public routes (`/[locale]/...`) and English-only `/admin`. | All 14 public route templates return HTTP 200 for valid inputs in `en` and `te`. | Phase 2–3 |
| `REQ-NAV-002` | Sec 9 | [CONFIRMED] | Invalid routes and unpublished/archived products return HTTP 404. | Requests to unknown slugs or `draft`/`archived` product slugs return HTTP 404 status. | Phase 3, 6 |
| `REQ-NAV-003` | Sec 6, 10 | [CONFIRMED] | Responsive header with logo, nav links, mega menu with category images, search, wishlist icon, `en`/`te` switcher, and mobile drawer. | All header controls present and functional across mobile/tablet/desktop viewports. | Phase 2 |
| `REQ-NAV-004` | Sec 10 | [CONFIRMED] | Mega menu supports keyboard navigation, mobile interaction, and accessible focus management. | Tab/Shift+Tab/Escape/Arrow navigation and screen-reader ARIA attributes verified. | Phase 2, 6 |
| `REQ-NAV-005` | Sec 10 | [CONFIRMED] | Owner manages navigation labels, links, category images, and ordering via Admin. | Changes in `navigation_items` reflect on public header after cache revalidation. | Phase 4 |

### 2.4 Homepage (`REQ-HMP`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-HMP-001` | Sec 11 | [CONFIRMED] | Implement all 16 specified homepage sections (announcement bar through floating WhatsApp button). | All 16 sections render in defined order with responsive layouts. | Phase 2 |
| `REQ-HMP-002` | Sec 11 | [CONFIRMED] | Use predefined CMS section types (not a freeform drag-and-drop builder). | `homepage_sections` supports fixed `section_type` enum values only. | Phase 3–4 |
| `REQ-HMP-003` | Sec 5, 11 | [CONFIRMED] | Owner can edit, reorder, enable, and disable applicable homepage sections. | Admin reorder/toggle updates homepage display order and visibility deterministically. | Phase 4 |
| `REQ-HMP-004` | Sec 6, 19 | [CONFIRMED] | Display metal rates exclusively in the homepage announcement bar. | No metal rate widgets appear on interior pages or dedicated rate routes. | Phase 2–4 |

### 2.5 Catalogue, Classification & Product Lifecycle (`REQ-CAT`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-CAT-001` | Sec 12 | [CONFIRMED] | Support 5 jewellery types (Gold, Silver, Platinum, Diamond, Artificial) distinguishing base metal vs. gemstone where appropriate. | Schema supports `material_id` plus optional gemstone/diamond attributes on non-diamond base metals. | Phase 3 |
| `REQ-CAT-002` | Sec 12 | [CONFIRMED] | Support 13 initial categories managed dynamically in Admin. | All 13 categories seeded; Admin CRUD creates/updates/reorders categories. | Phase 3–4 |
| `REQ-CAT-003` | Sec 12 | [CONFIRMED] | Support 7 initial collections with multi-collection assignment per product. | Many-to-many `product_collections` join allows 0..N collections per product. | Phase 3–4 |
| `REQ-CAT-004` | Sec 13 | [CONFIRMED] | Support complete product entity fields (ID, unique SKU, unique slug, bilingual title/description, material, category, collections, occasion, dynamic specs, availability, 1–5 images, 0–1 video, featured, bestseller, SEO metadata, alt text, status, timestamps). | All fields validated via Zod and persisted in normalized PostgreSQL tables. | Phase 3–4 |
| `REQ-CAT-005` | Sec 6, 13 | [CONFIRMED] | Dynamic specifications depend on jewellery type; empty optional specs are hidden on public PDP; filterable attributes use strictly typed values/units. | Unfilled specs omitted on PDP; numeric weight/purity validated and unit-consistent. | Phase 2–4 |
| `REQ-CAT-006` | Sec 5, 6, 13 | [CONFIRMED] | Availability statuses: `In Stock`, `Out of Stock`, `Made to Order`. Out-of-stock products remain visible with status badge and WhatsApp enquiry button. | All 3 statuses display accurately; `Out of Stock` PDP retains active WhatsApp enquiry CTA. | Phase 2–3 |
| `REQ-CAT-007` | Sec 13 | [CONFIRMED] | Publication workflow: `Draft`, `Preview`, `Published`, `Archived`, `Restore`. Only `Published` non-archived products appear publicly. | RLS + query filters block `draft` and `archived` items from public endpoints/pages. | Phase 3–4 |

### 2.6 Search, Filtering & Pagination (`REQ-SRC`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-SRC-001` | Sec 14 | [CONFIRMED] | Search products by title (EN/TE), SKU, category, material, and descriptions. | Search returns accurate matches within < 500ms p95 across 500 products. | Phase 3, 6 |
| `REQ-SRC-002` | Sec 5, 14 | [CONFIRMED] | Filter by material, category, purity, weight range, occasion, collection, and availability. | Combining multiple filters updates URL query params and returns matching server-filtered rows. | Phase 2–3 |
| `REQ-SRC-003` | Sec 14 | [PROPOSED] | Sort by Newest first, Featured products, and Product name (A–Z); strictly prohibit price sorting/filtering. | No price sort/filter parameters accepted by API or rendered in UI. | Phase 2–3 |
| `REQ-SRC-004` | Sec 6, 14 | [CONFIRMED] | Server-side pagination with `Load More` button, stable ordering, loading skeletons, empty states, and error states. | Appending next page never duplicates or skips items; full catalogue never loaded upfront. | Phase 2–3 |

### 2.7 Product Details, WhatsApp & Wishlist (`REQ-PDP`, `REQ-WA`, `REQ-WSH`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-PDP-001` | Sec 15 | [CONFIRMED] | PDP shows gallery (1–5 images) + zoom, optional video, SKU, material, category, description, dynamic specs, availability, "Price on enquiry", WhatsApp button, wishlist button, sharing, related products. | All PDP elements render cleanly in `en`/`te`; zoom works via mouse and keyboard/tap. | Phase 2–3 |
| `REQ-WA-001` | Sec 16 | [CONFIRMED] | Individual product WhatsApp enquiries include product title, SKU, and canonical URL, properly URL-encoded, plus floating button & general/custom repair enquiries. | Generated `https://wa.me/...` link decodes to exact template with title, SKU, and URL. | Phase 2, 5 |
| `REQ-WA-002` | Sec 16 | [CONFIRMED] | WhatsApp business number configurable via Admin; clicks tracked via GA4. | Updating number in `site_settings` updates all WhatsApp links; clicks fire GA4 event. | Phase 4–5 |
| `REQ-WSH-001` | Sec 5, 17 | [CONFIRMED] | Browser `localStorage` wishlist: add/remove, persist across refresh, display on `/[locale]/wishlist`, gracefully handle unavailable/archived items, no DB storage. | Saved items survive browser reload; removed/archived SKUs show safe fallback notice instead of crashing. | Phase 2–3 |

### 2.8 Admin Panel & Metal Rates (`REQ-ADM`, `REQ-MET`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-ADM-001` | Sec 5, 6, 18 | [CONFIRMED] | Single-owner English-only responsive Admin Panel covering all 20 modules (Section 18). | All 20 modules accessible to authenticated MFA owner across mobile, tablet, desktop. | Phase 4 |
| `REQ-ADM-002` | Sec 18 | [CONFIRMED] | Product admin supports create, edit, media upload/reorder/primary select, AI Telugu translation + edit, preview, publish, archive, restore, search/filter, bulk import/edit. | End-to-end Playwright admin suite verifies every product workflow step. | Phase 4–6 |
| `REQ-MET-001` | Sec 5, 19 | [CONFIRMED] | Manual admin entry for 22K gold, 24K gold, and silver rates in INR with explicit unit (`per gram` proposed), numeric validation, timestamp, and internal history retention. | Invalid/negative numbers rejected; every update inserts an immutable `metal_rates` row with timestamp. | Phase 3–4 |

### 2.9 Multilingual & AI Translation (`REQ-I18N`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-I18N-001` | Sec 6, 20 | [CONFIRMED] | Public website supports `en` (default) and `te` via `next-intl` static JSON (`en.json`, `te.json`) and bilingual DB tables. | Switching locale preserves route context and renders localized UI + DB content. | Phase 1–3 |
| `REQ-I18N-002` | Sec 5, 20 | [CONFIRMED] | Server-side Gemini API generates Telugu draft on admin request; admin reviews/edits before saving to DB; never translate per visitor at runtime. | `/api/admin/translate` runs server-side only; public visitors read pre-saved DB text; graceful fallback on API failure. | Phase 4–5 |
| `REQ-I18N-003` | Sec 20 | [CONFIRMED] | Define consistent fallback policy for missing Telugu content without misleading SEO metadata. | Missing `te` product/page falls back cleanly (banner/notice) and avoids emitting misleading translated SEO claims. | Phase 2–3 |

### 2.10 Product Import & Media / Video (`REQ-IMP`, `REQ-MED`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-IMP-001` | Sec 5, 21 | [CONFIRMED] | Support manual creation, CSV/Excel bulk import, and authorized external data importer; imported items remain `Draft` until reviewed and approved. | Automated imports never set `status = 'published'`; duplicate SKUs are flagged/blocked. | Phase 4–5 |
| `REQ-IMP-002` | Sec 21 | [CONFIRMED] | Authorized importer enforces source allowlist, SSRF checks, rate limits, file/MIME/size checks, HTML sanitization, permission logging, and background/local execution for long jobs. | Private/loopback URLs rejected; non-allowlisted domains rejected; validation report persisted in `import_jobs`. | Phase 5–6 |
| `REQ-MED-001` | Sec 5, 22 | [CONFIRMED] | Cloudinary stores images/videos via signed uploads; PostgreSQL stores metadata/references (`media_library`); max 5 images + 1 optional video per product. | DB trigger/constraint rejects > 5 images or > 1 video per product; safe deletion checks references. | Phase 3–5 |
| `REQ-MED-002` | Sec 22 | [PROPOSED] | Delivery optimization targets: Thumbnail 30–100 KB, Display 100–300 KB, Zoom 300–800 KB, Banner 150–500 KB, Hero video 2–5 MB (`WebP`/`AVIF`/`MP4`/`WebM`). | Cloudinary transformation presets verified in Lighthouse/DevTools network audits. | Phase 5–6 |
| `REQ-MED-003` | Sec 6, 23 | [CONFIRMED] | Pre-rendered promotional videos via Google Flow/Veo + Remotion; poster images, muted/lazy delivery, reduced-motion fallback, accessible controls; no runtime per-visitor rendering; no misleading AI stock claims. | Videos served as pre-rendered CDN MP4/WebM with posters and disclosure/editorial separation from real inventory. | Phase 5–6 |

### 2.11 Reviews, Security, SEO, Analytics, Scalability, Backup & Deployment (`REQ-REV`..`REQ-DEP`)

| ID | Source | Status | Requirement | Measurable Acceptance Criteria | Target Phase |
|---|---|---|---|---|---|
| `REQ-REV-001` | Sec 5, 24 | [CONFIRMED] | Display genuine admin-approved reviews (with permission/source) and Google review link; no public review submission form; zero fabricated reviews. | Public site has no review submission form; admin review entry requires source & permission flag. | Phase 2–4 |
| `REQ-SEC-001` | Sec 29 | [CONFIRMED] | Single-owner Supabase Auth with public signup disabled, TOTP MFA enforced, RLS, Zod validation, CSRF/XSS/SSRF/SQLi protections, CSP, rate limiting, audit logs, and zero exposed server secrets. | Unauthenticated or non-MFA sessions receive 401/403 on `/admin` & `/api/admin/*`; OWASP ZAP high/critical = 0. | Phase 3–6 |
| `REQ-SEO-001` | Sec 30 | [CONFIRMED] | Bilingual metadata, canonical URLs, `hreflang`, dynamic `sitemap.xml`, `robots.txt`, JSON-LD (`JewelryStore`, `Organization`, `Product` without prices/offers, `BreadcrumbList`), slug redirects, Wanaparthy local SEO, GBP & GSC. | Rich results validator passes with 0 errors; `/admin` & drafts excluded from sitemap and marked `noindex`. | Phase 3–7 |
| `REQ-ANA-001` | Sec 31 | [CONFIRMED] | GA4 event tracking (`page_view`, `view_item`, `view_category`, `view_collection`, `search`, `add_to_wishlist`, `whatsapp_click`, `language_switch`) + server-side GA Data API in Admin, Sentry error monitoring, uptime monitoring, no PII in analytics, privacy/consent handling. | All 8 standardized events visible in GA4 DebugView; zero PII/price fields in GA4 payloads; Sentry captures test error. | Phase 5–7 |
| `REQ-PRF-001` | Sec 32 | [PROPOSED] | Performance targets: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1, Lighthouse >= 90 (lab), API p95 < 500ms, error rate < 1%. | Measured in Lighthouse/PSI and k6 staging runs before production sign-off. | Phase 6 |
| `REQ-SCL-001` | Sec 33 | [CONFIRMED] | Authorized k6 load tests at 100, 500, and 1,000 concurrent VUs measuring latency, RPS, error rate, DB utilization/connections, and cache effectiveness. | Load test report documents all 3 concurrency tiers; bottlenecks trigger infra upgrade before launch. | Phase 6 |
| `REQ-BKP-001` | Sec 34 | [CONFIRMED] | Scheduled backups (daily DB + manifest, weekly/post-import media, config, GitHub), 30-day encrypted off-site retention, documented restoration & monthly drills. | [PROPOSED] RPO <= 24h, RTO <= 4h; restoration drill executed and timed in Phase 6. | Phase 5–7 |
| `REQ-DEP-001` | Sec 35, 39 | [CONFIRMED] | GitHub Actions CI/CD, Preview -> Staging -> Manual Prod Approval, commercial hosting for live site (not Vercel Hobby), zero test data in prod, rollback plan, owner handover. | CI passes lint/typecheck/tests/build; staging verified; production checklist 100% signed off. | Phase 7 |

---

## 3. Out-of-Scope Registry (Section 43)

The following items are **strictly prohibited** in the initial scope (`OOS-001` to `OOS-016`):

| ID | Prohibited Feature |
|---|---|
| `OOS-001` | Online payment gateway |
| `OOS-002` | Shopping cart |
| `OOS-003` | Checkout flow |
| `OOS-004` | Customer registration |
| `OOS-005` | Customer authentication / login |
| `OOS-006` | Order management |
| `OOS-007` | Order tracking |
| `OOS-008` | Shipping / logistics integration |
| `OOS-009` | Multiple admin accounts / multi-role RBAC |
| `OOS-010` | Exact inventory quantity / stock-count management |
| `OOS-011` | Automatic external metal-rate API |
| `OOS-012` | Dedicated public metal-rate page |
| `OOS-013` | Complete drag-and-drop website builder |
| `OOS-014` | Multi-vendor marketplace |
| `OOS-015` | Native mobile application (iOS/Android) |
| `OOS-016` | Public customer review submission form & speculative future features |

---

## 4. Unresolved Dependencies & Manual Owner Inputs (Section 44)

Refer to [docs/owner-decisions.md](./owner-decisions.md) for owner-confirmed items resolved after Phase 2 (**#3 Verified English business name: `Srinivas Jewellery & Works`** and **#18 BIS Hallmark & `22K (916) Gold` purity authorization**). The remaining inputs below remain `[UNRESOLVED]` until confirmed for their gating phase:

| Category | Status / Remaining Input | Gating Phase | Placeholder Policy Until Resolved |
|---|---|---|---|
| **Branding & Identity** | 1. Original business logo (`assets/brand-originals/` archived, WebP emblem live); 2. Final brand colours (pending final confirmation); ~~3. Verified business name~~ (**Resolved:** `Srinivas Jewellery & Works`) | Phase 2 (done) / Phase 7 (final) | Optimized WebP emblem + proposed `#141210`/`#C5A059`/`#FAF7F0`/`#722F37` tokens |
| **Store & Contact** | 4. Verified address; 5. Verified phone; 6. WhatsApp Business number; 7. Business hours; 8. Google Business Profile URL; 9. Google Maps location; 10. Social media links; 11. Actual business service offerings | Phase 2 (sample) / Phase 7 (final) | Clearly labelled sample Wanaparthy placeholder data; blocked from production deploy |
| **Design Research** | 12. Exact reference website URLs (Lalithaa, CBJ Gold, platinum inspiration) | Phase 2 (done) | Reference websites reviewed during Phase 2 design planning |
| **Catalogue & Proof** | 13. Actual jewellery product inventory; 14. Authorized product images; 15. Authorized product descriptions; 16. Store photographs; 17. Genuine customer reviews (with permission); ~~18. Verified purity & hallmark claims~~ (**Resolved:** Owner-verified BIS Hallmark & `22K (916) Gold` where applicable) | Phase 2–5 (sample) / Phase 7 (final) | Sample/demo products (`status=draft` or seeded dev fixtures) strictly barred from production; hallmark/916 wording restricted to verified applicable gold items |
| **Dev Infrastructure** | 19. Supabase account; 20. Cloudinary account; 21. Gemini API credentials; 22. GA4 property; 23. Google Search Console config; 24. GitHub repository | Phase 3 / Phase 5 / Phase 7 | Local mock/dev environment variables in `.env.example` |
| **Production & Ops** | 25. Domain name; 26. Commercial hosting plan; 27. Off-platform backup destination; 28. Approved production budget | Phase 6–7 | Preview deployments & planning budget placeholders only |

---

## 5. Production Release Gate (Section 45)

The system is approved for production **only** when all 24 criteria in `source-requirements.md` Section 45 are verified with documented evidence: all routes & bilingual EN/TE content verified, responsive layouts verified, search/7 filters/Load More/wishlist/WhatsApp verified, Admin + TOTP MFA + authorization verified, media upload/optimization & validated import workflows verified, metal rates verified, SEO/accessibility/performance/k6 scalability verified, zero critical/high security findings, operational backups + tested restoration, GA4/Sentry active, real owner inventory & media permissions verified, commercial hosting active, and final business owner sign-off obtained.
