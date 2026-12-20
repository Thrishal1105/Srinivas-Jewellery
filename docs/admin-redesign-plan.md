# Srinivas Jewellery & Works — Owner-Friendly Admin Panel Redesign Plan

**Status:** Implemented Locally (Stages 1–8 Complete — Awaiting Owner Visual Review Before Push/Deploy)  
**Baseline:** `main` @ `e07190f`  
**Design References:** Chithrika Digital Studio Admin (Overview & Media Library screenshots) + Srinivas Jewellery & Works workspace concept mockup  
**Governing Rules:** [AGENTS.md](../AGENTS.md), [source-requirements.md](./source-requirements.md), [owner-decisions.md](./owner-decisions.md)

---

## 1. Current Admin UX Problems (Observed in Codebase)

1. **Overloaded Navigation (`src/components/admin/AdminShell.tsx`):** Displays **20 separate links across 5 groups** (*Overview, Catalogue, Storefront & Content, Rates/Reviews & Imports, Operations & Security*), forcing a non-technical owner to hunt across developer-labelled pages (*Categories & Specs, Authorized Importer, SEO & Redirects, Activity Logs*).
2. **Developer-Centric Header & Badges (`AdminShell.tsx`, `admin/(protected)/page.tsx`, `backups/page.tsx`):**
   - Header displays technical security jargon (`TOTP AAL2 Verified • email@domain`) prominently instead of clean workspace breadcrumbs (`Jewellery workspace / Overview`).
   - Overview dashboard displays stale phase notices (`Phase 5 Pending` badge, `connects in Phase 5`, `Phase 5 & Phase 7` in Backups), 6 dense text-only KPI boxes, and no product/photo visuals.
   - `admin/layout.tsx` loads only `Inter` and omits the existing self-hosted `Playfair Display` serif heading font.
3. **Dense Table-First Catalogue (`AdminProductsTable.tsx`):** Opens directly on a multi-column table with bulk checkboxes rather than a visual jewellery card grid suited for recognising ornaments by photo.
4. **Overwhelming Single-Scroll Product Form (`AdminProductForm.tsx` — 1,109 lines):** Exposes technical fields (`SKU`, `slug`, `SEO`, `isAiDraft`, alt text overrides) alongside everyday tasks (uploading photos, title, availability) without clear progressive grouping or unsaved-change indicators.
5. **Cluttered Media Screen (`AdminMediaManager.tsx`):** Mixes manual URL registration inputs directly alongside Cloudinary upload controls instead of a calm visual photo grid with a slide-over detail drawer.
6. **Fragmented Website Editing:** Homepage sections, static pages, header/footer menu, customer reviews, and Telugu translations sit in 5 separate top-level sidebar destinations.
7. **Persistent Feedback Banners:** Inline `AdminAlertBanner` messages stay visible until manual refresh/navigation instead of auto-dismissing toast notices like the Chithrika reference (`Enquiry updated ×`).

> **Note:** An **Enquiries** module from the Chithrika reference will **not** be added — Srinivas Jewellery & Works uses WhatsApp-based enquiries.

---

## 2. Design System Adaptation

Retain the Chithrika screenshots' calm, airy layout while applying the existing Srinivas Jewellery & Works brand palette and self-hosted fonts:

| Token / Element | Value / Implementation |
|---|---|
| Page Canvas | `#FAF7F0` (Warm Ivory) |
| Sidebar & Cards | `#FFFFFF` with subtle `#E8E1D5` borders & `rounded-2xl` / `rounded-xl` corners |
| Dark Hero Welcome Banner | `#141210` with subtle warm gradient fade into approved jewellery visual |
| Primary Text | `#141210` (secondary text `#5C534A` / `#4A433D` for WCAG 2.2 AA contrast) |
| Gold Accent & Hero CTA | `#C5A059` (hover `#B38D46`, dark `#141210` button text for high contrast) |
| Active Sidebar Pill | Soft ivory/gold wash (`bg-[#F3ECE0] text-[#141210]` with `#8A6520` icon) |
| Silver & Maroon Accents | `#C0C0C0` subtle dividers/tags; `#722F37` maroon primary actions on light surfaces |
| Typography | `Playfair Display` (`font-display`, already self-hosted in `src/lib/fonts.ts`) for workspace/banner headings + `Inter` (`font-sans`) for all UI labels, inputs, and controls |
| Icons | `lucide-react` outline icons (consistent `18px` stroke) |
| Motion & Contrast | Minimal subtle transitions; WCAG 2.2 AA contrast everywhere; zero glassmorphism or heavy charts |

---

## 3. Simplified Sidebar Navigation (6 Primary + 2 Footer Items)

```text
[Logo Emblem]  Srinivas
               Jewellery & Works
─────────────────────────────────
1. Overview            (/admin)
2. Jewellery           (/admin/products)
3. Media library       (/admin/media)
4. Website content     (/admin/homepage)   ← Tabbed hub: Homepage | Pages | Menu | Reviews | Translations
5. Metal rates         (/admin/metal-rates)
6. Business settings   (/admin/settings)   ← Includes "Advanced settings" section linking technical tools
─────────────────────────────────
   Help & support      (/admin/help)       ← Simple owner guide & keyboard/photo tips
   Sign out            (existing POST /api/admin/logout)
```

- **Header Bar (Clean):** Left: Breadcrumb (`Jewellery workspace / Overview`, dynamically matching active section) + mobile menu toggle. Right: `View website ↗` button (opens `/en` in a new tab).
- **Dismissible Notification Bar:** Optional subtle top toast banner (auto-dismisses after ~5s, manual `×` close button, clears on route change).

---

## 4. Complete Existing-to-New Module Mapping (Zero Lost Functionality)

All **20 existing admin routes** remain intact with full server-side authorization (`requireVerifiedOwner` + TOTP `aal2`). Nothing is deleted.

| # | Existing Module / Route | New Home in Redesigned Workspace | Presentation |
|---|---|---|---|
| 1 | Dashboard (`/admin`) | **Overview** (Sidebar #1) | Hero banner + 4 live KPI cards + recent jewellery & photos + quick actions + plain-language activity |
| 2 | Products (`/admin/products`) | **Jewellery** (Sidebar #2) | Visual card grid default + compact bulk table toggle |
| 3 | Add/Edit Product (`/admin/products/new`, `[id]`) | **Jewellery → Add/Edit** | 5-section owner-friendly form with sticky action bar |
| 4 | Materials (`/admin/materials`) | **Jewellery → Sub-tab: Materials** | Grouped tab inside Jewellery workspace (direct route preserved) |
| 5 | Categories & Specs (`/admin/categories`) | **Jewellery → Sub-tab: Categories** | Grouped tab inside Jewellery workspace (direct route preserved) |
| 6 | Collections (`/admin/collections`) | **Jewellery → Sub-tab: Collections** | Grouped tab inside Jewellery workspace (direct route preserved) |
| 7 | Bulk Import (`/admin/imports/bulk`) | **Jewellery → Secondary Action: Bulk upload** | CSV/Excel draft upload linked from Jewellery header (direct route preserved) |
| 8 | Media Library (`/admin/media`) | **Media library** (Sidebar #3) | Spacious 3–4 col photo/video grid + detail drawer |
| 9 | Homepage (`/admin/homepage`) | **Website content → Homepage** (Sidebar #4) | Visual section cards with edit, show/hide, move up/down |
| 10 | Pages (`/admin/pages`) | **Website content → Website pages** | Plain-named page cards (`About`, `Services`, `Contact`, `Privacy`, `Terms`) |
| 11 | Navigation (`/admin/navigation`) | **Website content → Menu** | Simple header/footer link ordering & labels |
| 12 | Reviews (`/admin/reviews`) | **Website content → Reviews** | Genuine customer reviews + Google review link shortcut |
| 13 | Translations (`/admin/translations`) | **Website content → Translations** | Gemini Telugu drafting, manual edit & approval |
| 14 | Metal Rates (`/admin/metal-rates`) | **Metal rates** (Sidebar #5) | Clean 22K/24K/Silver cards + update form + history |
| 15 | Business Settings (`/admin/settings`) | **Business settings** (Sidebar #6) | Business info + Google Maps/Review/Social + **Advanced settings** cards |
| 16 | SEO & Redirects (`/admin/seo`) | **Business settings → Advanced** | Plain-English card link (direct route preserved) |
| 17 | Analytics (`/admin/analytics`) | **Business settings → Advanced** | Plain-English card link (direct route preserved; honest unconfigured state) |
| 18 | Admin Security (`/admin/security`) | **Business settings → Advanced** | Plain-English card link (direct route preserved) |
| 19 | Activity Logs (`/admin/logs`) | **Business settings → Advanced** | Plain-English card link (direct route preserved) |
| 20 | Backup & Recovery (`/admin/backups`) | **Business settings → Advanced** | Plain-English card link (direct route preserved; stale Phase 5 text removed) |
| + | Authorized Importer (`/admin/imports/external`) | **Business settings → Advanced** | Plain-English card link (direct route preserved) |
| + | *New:* Help & support (`/admin/help`) | **Sidebar Footer** | Concise owner playbook (uploading photos, updating rates, Maps embed tip, WhatsApp) |

---

## 5. Page-by-Page Redesign Plan

### A. Overview Dashboard (`/admin`)
- **Welcome Banner:** Dark `#141210` rounded card featuring `SRINIVAS JEWELLERY & WORKS` eyebrow, `Playfair Display` heading `"Your jewellery workspace."`, subtitle `"Manage your jewellery, photos and website in one place."`, warm gold `"+ Add jewellery"` button, and a rounded showcase visual drawn strictly from existing approved brand/library media (never unauthorized stock imagery).
- **4 Real Summary Cards (Live DB counts only, zero fabricated numbers):**
  1. `Published jewellery` → links to `/admin/products?status=published`
  2. `Media files` → links to `/admin/media`
  3. `Draft jewellery` → links to `/admin/products?status=draft`
  4. `Metal rates` (shows last updated IST date/time or `"Not updated yet"`) → links to `/admin/metal-rates`
- **Quick Actions Row (4 clean buttons):** `Add jewellery`, `Upload photos`, `Update metal rates`, `Edit website`.
- **Visual Preview Strips:**
  - *Recently added jewellery* (up to 4 visual cards with `View all jewellery`)
  - *Recently uploaded photos* (up to 4 media thumbnails with `All media`)
- **Recent Activity:** Last 5 meaningful business actions translated to plain English (e.g., `"Updated 22K gold rate"`, `"Published necklace"`, `"Saved business settings"`).
- **Removed:** All `Phase 5 Pending` badges, development alerts, and 6 dense numeric-only boxes.

### B. Jewellery Management (`/admin/products` + grouped sub-tabs)
- **Sub-navigation Pills:** `All jewellery` | `Materials` | `Categories` | `Collections` + secondary `Bulk upload` button on the right.
- **Toolbar:** Search (`Search by jewellery name or code`), Material dropdown, Category dropdown, Collection dropdown, Availability dropdown, Status dropdown (`Active`, `Published`, `Draft`, `Archived`), and a subtle `Grid / Table` view toggle (**Grid is default**).
- **Product Card Grid (3–4 cols desktop, 2 cols tablet, 1–2 cols mobile):**
  - Clean square/4:3 primary thumbnail (`MediaPreviewThumb` / optimized Cloudinary thumb).
  - Title, Material · Category subtitle, plain Availability pill (`In stock`, `Out of stock`, `Made to order`), Publication pill (`Live`, `Draft`, `Archived`).
  - Actions: Primary `Edit` button + `⋮` More menu (`Preview`, `Publish` / `Move to draft`, `Archive`, `Restore` when archived).
- **Compact Table View (Secondary):** Retains existing multi-select checkboxes and bulk actions (`Publish`, `Move to draft`, `Archive`, `Restore`, `Add to collection`).
- **Pagination:** Clean `Load more` / page controls matching existing data volume (`100–500` items).

### C. Simplified Add/Edit Jewellery Form (`/admin/products/new` & `[id]`)
Refactor `AdminProductForm.tsx` visually into **5 calm, numbered card sections** (preserving `fn_admin_save_product` atomic transaction, Zod validation, and bilingual publication rules):
1. **Photos and video** — Drag/click upload or pick from library; clear slots (up to 5 photos + 1 optional video); set primary photo; move left/right to reorder; replace/remove.
2. **Jewellery details** — Product name, Material, Category, Collection, Description, Purity & Approx. Weight (where applicable), and existing category-specific details.
3. **Availability** — Clear 3-card radio selector: `In stock`, `Out of stock` (enquiry still active), `Made to order`.
4. **Telugu content** — `"Generate Telugu translation"` (Gemini draft) button, clean review/edit fields, clear status indicator (`Translation needs review` vs `Approved`), manual `"Approve Telugu translation"` toggle.
5. **Advanced product options** *(collapsible `<details>` card, closed by default on new items)* — SKU (auto-suggested default if blank where valid, never overwriting manual input), Website link (`slug`), Search title/description (`SEO`), `Featured` & `Bestseller` toggles.
- **Sticky Action Bar:** Shows subtle `"Unsaved changes"` warning when dirty (plus `beforeunload` browser prompt) with `Save draft`, `Preview`, and `Publish` (or `Save changes`).

### D. Media Library (`/admin/media` — Chithrika Reference)
- **Header:** Serif/clean title `Media library`, subtitle `"Upload, replace and organise the photos and videos on your website."`, primary `"+ Add photos"` button (supports **multi-file** signed Cloudinary upload with per-file progress & clear error messages).
- **Filter Toolbar:** Wide search input (`Search by title or where it's used`), Category/Collection filter, Type (`All`, `Photos`, `Videos`), Usage (`All`, `Used`, `Unused`), and file count (`N files`).
- **Grid:** 4 columns desktop (`xl:grid-cols-4 lg:grid-cols-3`), 2–3 tablet, 1–2 mobile. Crisp thumbnails, clean title, single category/collection or usage line underneath.
- **Detail Slide-Over Drawer / Dialog:** Click any card to view larger preview, edit Title & Alternative text (EN/TE), inspect exact **"Where it is used"** links (products/categories/collections/pages), `Replace media`, `Copy URL`, and `Delete` (preserves safe deletion check — blocks deletion while still referenced with a plain explanation).
- **Manual URL Registration:** Tucked cleanly inside an expandable `"Advanced: add existing Cloudinary link"` toggle so everyday owners never see `cloudinary_public_id`.

### E. Website Content Hub (`Homepage` | `Website pages` | `Menu` | `Reviews` | `Translations`)
Shared tab header bar (`WebsiteContentTabs.tsx`) across `/admin/homepage`, `/admin/pages`, `/admin/navigation`, `/admin/reviews`, and `/admin/translations`:
- **Homepage:** Visual cards for each predefined section with thumbnail/preview, plain description, `Edit`, `Show/Hide` toggle, `Move up / Move down` buttons, and `Preview website`.
- **Website pages:** Clean cards named `About us`, `Our services`, `Contact us`, `Privacy policy`, `Terms & conditions` with English/Telugu edit forms and image selection.
- **Menu:** Clean ordered list of Header & Footer links with plain-English labels.
- **Reviews:** Genuine customer reviews list + permission checkbox + direct link to Business settings Google review link.
- **Translations:** Filterable list (`Needs review` / `Approved`) with Gemini batch draft, inline manual edit, and approve toggle.

### F. Metal Rates (`/admin/metal-rates`)
- 3 prominent ivory/gold rate cards side by side: **22K (916) Gold**, **24K Gold**, and **Silver** showing current `₹ / gram` and last updated IST timestamp.
- Simple inline update form (choose metal or update clearly with positive-number validation, optional note, `Update rate` button, instant confirmation toast).
- Clean scrollable `"Previous rates"` history list below. Manual updates only (no live market APIs).

### G. Business Settings (`/admin/settings`) & Advanced Settings
- **Card 1 — Business information:** Business name (EN/TE), Showroom logo picker, Address (EN/TE), Opening hours (EN/TE), Phone number, WhatsApp number.
- **Card 2 — Google & social links:** Three clearly separated independent fields with plain hints:
  - *Google Maps directions link*
  - *Google Maps embed* (accepts URL or pasted `<iframe>` snippet; preserves strict `sanitizeGoogleMapsEmbedUrl` + safe fallback)
  - *Google review link*
  - *Instagram, Facebook, YouTube*
- **Card 3 — Storefront display toggles:** Floating WhatsApp button, Homepage metal rates bar.
- **Card 4 — Advanced settings (Grid of 6 calm link cards with plain-English explanations):**
  - `SEO & website links` (`/admin/seo`)
  - `Website traffic` (`/admin/analytics`)
  - `Security & sign-in` (`/admin/security`)
  - `Activity history` (`/admin/logs`)
  - `Backups & recovery` (`/admin/backups`)
  - `External product import` (`/admin/imports/external`)

---

## 6. Plain-Language Label Glossary

| Technical Term (Current) | Owner-Friendly Label (New) |
|---|---|
| `CRUD` / `Products` | `Manage jewellery` / `Jewellery` |
| `CMS` / `Storefront & Content` | `Website content` |
| `Media Asset` / `cloudinary_public_id` | `Photo or video` (ID tucked in Advanced) |
| `Slug` | `Website link` |
| `Revalidation` / `Cache invalidated` | `Website updated` |
| `Import job` | `Bulk upload` |
| `AI Draft` (`isAiDraft: true`) | `Translation needs review` |
| `Mutation failed` / raw DB error | `Changes could not be saved. Please try again.` |
| `TOTP AAL2 Verified` (header pill) | Clean workspace breadcrumb; security status shown in `Business settings → Security & sign-in` |

---

## 7. Reusable Component Strategy & Files to Modify

### New Lightweight Shared Components (`src/components/admin/ui/` or `src/components/admin/`)
- `AdminWorkspaceTabs.tsx` — shared pill tabs for **Jewellery** (`All jewellery | Materials | Categories | Collections`) and **Website content** (`Homepage | Website pages | Menu | Reviews | Translations`).
- `AdminToastBanner.tsx` — dismissible, auto-clearing feedback notification bar (clears on route change).
- `AdminConfirmDialog.tsx` — accessible confirmation modal for archive/delete/unpublish actions (replacing raw `window.confirm` if any).
- `AdminStatCard.tsx` — Chithrika-style white summary card with soft icon tint, metric, and `↗` arrow link.
- `AdminMediaDrawer.tsx` — slide-over detail drawer for Media Library (preview, title, alt text, usage list, replace, copy URL, safe delete).
- `src/app/admin/(protected)/help/page.tsx` — plain-English Help & Support owner guide.

### Existing Files to Modify (No Backend / API / DB Changes)
- `src/app/admin/layout.tsx` — load `playfairDisplay.variable` alongside `inter.variable`.
- `src/components/admin/AdminShell.tsx` — 6-item sidebar, logo mark, footer `Help & support` + `Sign out`, clean breadcrumb top bar + `View website ↗`.
- `src/components/admin/AdminSharedUi.tsx` — refine colour tokens (`#FAF7F0`, `#C5A059`, `#141210`, `#722F37`), card borders, plain-language status badges, serif page headings.
- `src/app/admin/(protected)/page.tsx` — Overview welcome banner, 4 live summary cards, quick actions, recent jewellery/photos, plain activity labels.
- `src/server/repositories/admin-repository.ts` & `src/server/services/admin-queries.ts` — add **read-only** dashboard query fields (recent 4 products with primary thumbnail, recent 4 media files, total media files count, usage list for media drawer). Zero writes or schema changes.
- `src/components/admin/AdminProductsTable.tsx` & `src/app/admin/(protected)/products/page.tsx` — default card grid + compact table toggle + grouped sub-tabs + availability/collection filters.
- `src/app/admin/(protected)/materials/page.tsx`, `categories/page.tsx`, `collections/page.tsx`, `imports/bulk/page.tsx` — add `AdminWorkspaceTabs` header + owner-friendly copy.
- `src/components/admin/AdminProductForm.tsx` — 5 grouped sections, collapsible advanced options, unsaved-change indicator + `beforeunload` warning.
- `src/components/admin/AdminMediaManager.tsx` & `src/app/admin/(protected)/media/page.tsx` — visual 3–4 col grid, multi-file upload with progress, search/category/collection/type/usage filters, slide-over `AdminMediaDrawer`.
- `src/app/admin/(protected)/homepage/page.tsx`, `pages/page.tsx`, `navigation/page.tsx`, `reviews/page.tsx`, `translations/page.tsx` & corresponding managers — add `AdminWorkspaceTabs` + plain-language cards/copy.
- `src/components/admin/AdminMetalRatesManager.tsx` & `src/app/admin/(protected)/metal-rates/page.tsx` — clean 3-rate summary cards + simple form + history.
- `src/components/admin/AdminSettingsManager.tsx` & `src/app/admin/(protected)/settings/page.tsx` — grouped business info, Google/social links, toggles, and 6-card `Advanced settings` section.
- `src/app/admin/(protected)/backups/page.tsx`, `analytics/page.tsx`, `seo/page.tsx`, `security/page.tsx`, `logs/page.tsx`, `imports/external/page.tsx` — plain-language headers, back-link to `Business settings`, remove stale `Phase 5` text.

---

## 8. Responsive Strategy

- **Desktop (`>= 1024px`):** Fixed/sticky `w-64` white sidebar, spacious `#FAF7F0` main canvas (`max-w-7xl`), breadcrumb header, 3–4 column product/media grids.
- **Tablet (`768px–1023px`):** Collapsible slide-over sidebar drawer (`lg:hidden`), 2–3 column grids, responsive 2-column form rows.
- **Mobile (`320px–767px`):** Hamburger drawer navigation, full-width single-column forms, `>= 44px` touch-friendly upload/rate/save controls, sticky mobile save bar on product form, zero horizontal overflow.

---

## 9. Security Preservation Checklist

- [x] Single-owner Supabase Auth + mandatory **TOTP `aal2` MFA** enforcement preserved in `admin/(protected)/layout.tsx`, `requireVerifiedOwner()`, and all `/api/admin/*` handlers (UI badge relocation does **not** weaken enforcement).
- [x] All **42 RLS policies**, column-level grants, and `service_role`-only `fn_admin_save_product` RPC unchanged; zero database migrations required.
- [x] Cloudinary signed uploads, cloud-name ownership check, format/size caps (`10 MB` image / `50 MB` video), and Safe Delete reference blocking preserved.
- [x] Gemini server-side draft-only Telugu workflow (`isAiDraft = true`, `isApproved = false` until manual approval) preserved.
- [x] Google Maps `sanitizeGoogleMapsEmbedUrl` strict allowlist & independent directions/embed/review fields preserved.
- [x] CSRF/origin validation, Upstash/in-memory rate limiting, `noindex`/`no-store` headers, and audit logging preserved.
- [x] No public storefront files modified; English-only admin retained; `AGENTS.md` and `docs/source-requirements.md` untouched.

---

## 10. Staged Implementation Sequence & Testing Gate

1. **Stage 1:** Typography (`Playfair Display` in admin layout), design tokens, `AdminShell` (6-item sidebar + footer + breadcrumb header), `AdminToastBanner`, `AdminConfirmDialog`, `AdminWorkspaceTabs`.
2. **Stage 2:** Overview Dashboard (welcome banner, 4 live KPI cards, quick actions, recent jewellery/photos, plain activity feed) + read-only dashboard query additions.
3. **Stage 3:** Jewellery management visual card grid + table toggle + filters + grouped sub-tabs (`Materials`, `Categories`, `Collections`, `Bulk upload`).
4. **Stage 4:** 5-section Add/Edit Jewellery form + collapsible Advanced options + unsaved-changes guard.
5. **Stage 5:** Visual Media Library + multi-file upload progress + search/filters + `AdminMediaDrawer` (usage list, replace, copy URL, safe delete).
6. **Stage 6:** Website content tabbed hub (`Homepage`, `Website pages`, `Menu`, `Reviews`, `Translations`).
7. **Stage 7:** Metal rates simplification, Business settings + 6-card Advanced settings hub, stale Phase-5 text cleanup, and `Help & support` page.
8. **Stage 8:** Responsive verification (`375px`, `768px`, `1440px`), before/after screenshots, `npm run lint`, `npm run typecheck`, `vitest run` (`RUN_LIVE_SUPABASE=true`), `npm run build`, Playwright admin E2E smoke + `axe-core` accessibility updates (to match new simplified navigation labels), and local Git commit (do **not** push or deploy until owner approves).

---

## Open Decisions for Owner Confirmation Before Coding

1. **Hero Banner Image on Overview:** Currently `media_library` uses local SVG samples (`seed.dev.sql`) and your uploaded brand emblem (`logo-emblem.webp`). Should the Overview welcome banner use your approved `logo-emblem.webp` blended on the dark `#141210` card until you upload a real jewellery hero photograph via Media Library (so no unauthorized stock photo is introduced)?
2. **Approval to Begin:** Please confirm you approve this plan to start **Stage 1 → Stage 8** implementation locally (no push/deploy until your final visual review).
