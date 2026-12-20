# Master Project Task Tracker — Srinivas Jewellery & Works

**Rule:** Update checkboxes as tasks are verified. Do not mark testing or production-readiness items complete without command/test output evidence.

---

## Phase 0 — Documentation Generation
- [x] Read `AGENTS.md` and `docs/source-requirements.md` completely
- [x] Produce Phase 0 implementation plan and obtain user approval
- [x] Generate `README.md`
- [x] Generate all 17 specification files in `docs/` (`project-requirements.md` through `task.md`)
- [x] Generate all 7 phase prompt files in `prompts/` (`01-project-setup.md` through `07-deployment.md`)
- [x] Preserve `AGENTS.md` and `docs/source-requirements.md` unmodified
- [x] Audit requirement IDs, consistency, out-of-scope rules, and unresolved dependencies
- [x] Apply all 8 Phase 0 independent audit documentation corrections (RLS/search_path/column protection, media FK & triggers, wishlist batch IDs, secure preview, hreflang symmetry, root tests/unit & proxy/middleware exclusion, CSP/Cloudinary origins, 8 GA4 events)
- [x] Obtain user approval to begin Phase 1

## Phase 1 — Project Setup (`prompts/01-project-setup.md`)
- [x] Verify Node.js, npm, and Git versions (`Node v24.16.0`, `npm 11.13.0`, `Git 2.54.0.windows.1`)
- [x] Initialize Next.js App Router (`16.5.1`) + TypeScript + Tailwind CSS + ESLint
- [x] Configure `shadcn/ui` (`components.json`, `Button`) and `lucide-react`
- [x] Establish `src/` modular folder structure, root `tests/unit/`, and `.env.example`
- [x] Configure proposed colour & typography tokens (`#141210`, `#C5A059`, `#FAF7F0`, `#722F37`, self-hosted `Playfair Display`, `Inter`, `Noto Sans Telugu`)
- [x] Configure `next-intl` (`en` default, `te`) with `src/proxy.ts` (`/` -> `/en`, `/admin` & `/api` excluded) and starter `en.json` / `te.json`
- [x] Build temporary bilingual verification homepage & `/admin` English-only placeholder
- [x] Configure Vitest smoke tests (`5/5` passed) & verify lint, `tsc --noEmit`, production build, `npm audit`, and isolated Playwright browser/responsive verification (`375px`, `768px`, `1440px`)
- [x] Obtain user approval to begin Phase 2

## Phase 2 — Frontend Development (`prompts/02-frontend.md`)
- [x] Implement dark/ivory layout, header, responsive drawer, and keyboard-accessible Mega Menu with category images
- [x] Implement all 16 homepage sections (using clearly marked 30-product sample data and supplied brand logo/banners)
- [x] Implement `/[locale]/jewellery`, `/[locale]/jewellery/[material]`, `/[locale]/category/[slug]`
- [x] Implement `/[locale]/collections` and `/[locale]/collections/[slug]`
- [x] Implement `/[locale]/search`, 7 filters (no price filter), 3 sorts (no price sort), URL sync, `Load More` skeletons/empty/error states
- [x] Implement `/[locale]/product/[slug]` (1–5 images + zoom, optional video slot, dynamic specs, Price on Enquiry, WhatsApp CTA, Wishlist button, Share, Related products, missing-Telugu fallback + `hreflang` symmetry)
- [x] Implement `localStorage` wishlist (`sjw_wishlist_v1`) & `/[locale]/wishlist` with unavailable-item reconciliation
- [x] Implement `/[locale]/about`, `/[locale]/services`, `/[locale]/contact`, `/[locale]/privacy-policy`, `/[locale]/terms`
- [x] Verify `en` & `te` static UI, responsive layouts (`375px`, `768px`, `1440px`), `Vitest` (`19/19`), `Playwright` (`14/14`), and `axe-core` WCAG 2.2 AA (`0` critical/serious)
- [x] Complete Phase 2 Quality Audit Remediation (SSR catalogue `CLS = 0`, Server Component `HomepageSections` + `PromoShowcase` island, WebP brand emblem compression `1,441.4 KB -> 35.4 KB`, `metadataBase` & `robots.ts` pre-production `noindex` guard, header wrapping & heading order fixes, PDP video/sample-data badges, 3-pass median Lighthouse mobile Perf `97–98` / desktop `100` / LCP `0.271s–1.918s`)
- [x] Complete Phase 2 Final Business Alignment & Closure (`Srinivas Jewellery & Works` official English spelling across app/metadata/WhatsApp/docs, `docs/owner-decisions.md` created & linked across specs and Phase 3–7 prompts, owner-verified BIS Hallmark & `22K (916) Gold` applied strictly where applicable, original brand JPGs preserved in non-public `assets/brand-originals/`, `@types/node` aligned to `^24.19.5` for Node `v24.16.0`)
- [x] Obtain user approval to begin Phase 3 (remaining owner inputs before launch: live 100–500 inventory & media, verified customer reviews & Google Review URL, confirmed public WhatsApp/Phone numbers & exact Google Maps showroom coordinates)

## Phase 3 — Backend Development (`prompts/03-backend.md`)
- [x] Configure Supabase client (`@supabase/ssr`, `@supabase/supabase-js`, `server-only`) with `REQUIRE_LIVE_DB=true` enforcement verified
- [x] Create and verify versioned SQL migrations (`0001`–`0009`, including `0007_harden_authenticated_column_grants.sql`, `0008_lock_parent_product_media_trigger.sql`, and `0009_catalogue_performance_rpc.sql`) for 21 core tables + `slug_redirects`, constraints, triggers (concurrent-safe max 5 images via `FOR UPDATE`, single primary, max 1 video, composite resource-type FK, `updated_at`), DB search/filter/sort RPC (`fn_search_published_product_ids`), and indexes on dev Supabase, plus `supabase/rollbacks/rollback_all.sql`, `supabase/seed.sql`, and idempotent `supabase/seed.dev.sql`
- [x] Verify live PostgreSQL RLS policies (`is_verified_owner()`), `WITH (security_invoker = true)` public views, `anon` & `authenticated` (`0007`/`0009`) column-level & write-privilege restrictions (`42501` blocking internal fields for non-owners and AAL1; `0` anon write privileges), and single-owner `profiles` partial unique index (`23505`)
- [x] Provision confirmed owner profile (`e512569c-8073-4ae7-ba43-cab54137a001` / `thrishalnani@gmail.com`) and verify single-owner Supabase Auth, TOTP MFA enforcement (`aal2`), CSRF origin checks, trusted callback host validation, `token_hash` + PKCE recovery (`forgot-password` -> callback -> `reset-password`), `/api/admin/logout`, `/admin/login`, `/admin/mfa-verify`, and `src/proxy.ts`
- [x] Implement `src/server/repositories/*`, `src/server/services/*`, `src/server/mappers/public-product-dto.ts`, and Zod validation schemas (`src/lib/validation/*`)
- [x] Implement & verify public & admin Route Handlers (`/api/products`, `/api/products/[slug]`, `/api/search` rate-limited `429`, `/api/categories`, `/api/collections`, `/api/metal-rates`, `/api/admin/*`)
- [x] Implement & verify Next.js `unstable_cache` / `React.cache` / `revalidateTag` targeted cache invalidation (`src/server/cache.ts`) and uncached `?preview=1` owner previews (`no-store`)
- [x] Replace frontend sample data with live DB queries (`REQUIRE_LIVE_DB=true`), `slug_redirects` `301` (`permanentRedirect`), `?preview=1` `aal2` gate (`404` for unauthorized/AAL1), JSON-LD, and `src/app/sitemap.ts`
- [x] Install PostgreSQL 17.12 CLI tools (`psql`/`pg_dump`/`pg_restore`) + Supabase CLI (`3.6.0`), reconcile remote migration history (`0001`–`0009` applied), and complete isolated disposable-DB (`sjw_restore_verify`) backup/restore verification
- [x] Complete permanent owner manual authentication, Forgot Password email recovery, old-password rejection, new-password login, TOTP MFA enrollment, verified `aal2` admin session (`"Owner Session (TOTP AAL2)"`), and sign-out testing
- [x] Verify DB-level filtering/search/pagination + caching backend performance improvements (`/en/jewellery` `5,725.78 ms` -> `66.01 ms` warm, PDP `3,112.09 ms` -> `45.74 ms` warm)
- [x] Run ESLint (`0` warnings), TypeScript (`0` errors), Vitest (`38/38` incl. live Supabase tests), live HTTP auth/preview/`token_hash`/cache suite, Playwright + `axe-core` (`14/14`), production build (`102/102`), and `npm audit` (`0` vulnerabilities)
- [x] Obtain user approval to close Phase 3 and begin Phase 4

## Phase 4 — Admin Panel (`prompts/04-admin-panel.md`)
- [x] Build English-only responsive `/admin` shell + Login + TOTP MFA flow
  - [x] Hide Owner Sign In and Verify TOTP MFA links/buttons when an `aal2` verified owner session is active
  - [x] Improve Sign Out button text contrast in admin header/toolbar
- [x] Implement Module 1: Dashboard (inventory stats + audit feed + Phase 5 GA4 slot)
- [x] Implement Module 2: Product Management (CRUD, dynamic specs, 5-image reorder/primary + 0–1 video, preview `?preview=1`, publish/archive/restore, bulk actions)
- [x] Implement Modules 3–5: Material, Category (mega menu images + attribute bindings + attribute definitions), Collection Management
- [x] Implement Modules 6–10: Media Library UI (metadata edit + Safe Delete), Homepage CMS, Page Management, Navigation Management, Translation Management
- [x] Implement Modules 11–20: Metal Rates, Customer Reviews (`permission_verified` gate), Bulk Import UI, Authorized Importer UI, Analytics UI, SEO & Redirects, Business Settings, Admin Security, Activity Logs, Backup & Recovery Status
- [x] Verify admin auth guards, `42/42` Vitest tests, `17/17` Playwright + `axe-core` E2E tests (`375px`/`768px`/`1440px`), `104/104` production build, ESLint, TypeScript, and `0`-vulnerability `npm audit`
- [x] Obtain user approval to begin Phase 5

## Phase 5 — Integrations (`prompts/05-integrations.md`)
- [x] Apply migration `0010_transactional_product_and_import_rpcs.sql` (`fn_admin_save_product` atomic transaction + `import_job_id` / `source_reference` support), tighten `next.config.ts` CSP & security headers, and sync `0001`–`0010` migration history
- [x] Implement Cloudinary signed upload endpoint (`/api/admin/media/sign`), format/size validation, `buildCloudinaryUrl` / `buildCloudinaryVideoPoster` optimization helpers, Admin upload wiring, and safe asset deletion (live Cloudinary upload/delivery/cleanup verified)
- [x] Implement server-side Gemini API Telugu draft translation (`/api/admin/translate` using `gemini-3.5-flash-lite`) with strict JSON schema, unapproved draft workflow (`isAiDraft: true, isApproved: false`), rate limiting, and `503` unconfigured fallback (live Gemini API & manual approval verified)
- [x] Implement CSV/Excel bulk product import (`papaparse` + `read-excel-file`, `draft` staging, duplicate SKU skip, forbidden price rejection, CSV reports, live `.csv` + `.xlsx` verified) & CLI helper (`scripts/importer/run-import.mjs`)
- [x] Implement SSRF-hardened Authorized External Data Importer (`/api/admin/import`, `AUTHORIZED_IMPORTER_ALLOWLIST`, private/loopback/metadata IP & redirect blocking, `node-html-parser` extraction without pricing; live external fetch deferred until partner domain is available)
- [x] Implement pre-rendered Remotion promotional video workspace (`remotion/`, `BrandLogoReveal` MP4 rendered & verified on Cloudinary) + `<PromoShowcase />` MP4/poster/`prefers-reduced-motion`/AI disclosure support
- [x] Implement GA4 8-event Consent Mode v2 storefront tracker (`page_view`, `view_item`, `view_category`, `view_collection`, `search`, `add_to_wishlist`, `whatsapp_click`, `language_switch`), Admin GA4 Data API widget (`/api/admin/analytics`, `/admin/analytics`), and Search Console verification metadata hook (live credentials deferred by owner until Phase 7 — Production Deployment; safe unconfigured state verified)
- [x] Configure PII-scrubbed Sentry monitoring (`sentry.*.config.ts`, `src/instrumentation.ts`, `global-error.tsx`) and AES-256-GCM backup automation (`scripts/backup/export-backup.mjs`, `.github/workflows/backup-nightly.yml`; isolated backup & `pg_restore` drill verified; Sentry credentials deferred until Phase 7)
- [x] Verify `53/53` Vitest tests (`RUN_LIVE_SUPABASE=true`), `20/20` Playwright + `axe-core` E2E tests, `107/107` production build, ESLint (`0` warnings), TypeScript (`0` errors), and `0`-vulnerability `npm audit`
- [ ] Obtain user approval to begin Phase 6

## Phase 6 — Testing & Optimization (`prompts/06-testing.md`) — CLOSED (Revised Scope)
- [x] Run full Vitest unit, live Supabase integration & Phase 6 security test suite (`57/57` passed across `14` files with `RUN_LIVE_SUPABASE=true`; `tests/security/phase6-security.test.ts` covering Cloudinary URL ownership, `.xlsx` size/row limits, DNS-rebinding SSRF pinning, and `anon` `fn_admin_save_product` `42501` denial)
- [x] Run Playwright E2E suite (`23/23` passed in Chromium/Edge; `5/5` passed in Google Chrome across public, admin, EN/TE, `320/375/768/1024/1440px`; local Firefox/WebKit blocked on Windows runtime DLLs — deferred to Linux CI in Phase 7)
- [x] Run `axe-core` WCAG 2.2 AA audit & keyboard navigation verification (`0` serious/critical violations across EN/TE storefront, PDP zoom modal Escape/focus return, and Admin routes)
- [x] Run OWASP ZAP `v2.17.1` DAST scan (`0` Critical, `0` High; `X-Powered-By` header removed via `poweredByHeader: false`), Git history secret scan (`0` leaks across `268` files), and RLS/MFA/SSRF/price-leakage checks
- [x] Run technical SEO audit (`sitemap.xml`, `robots.txt`, `hreflang`, canonicals, JSON-LD, `/preview/[slug]` `noindex`/`no-store`, `404` & `307`/`308` checks while preserving `NEXT_PUBLIC_ALLOW_INDEXING=false`)
- [x] Implement & capture Lighthouse/performance baseline (`62` SSG/ISR public PDPs via dedicated `/[locale]/preview/[slug]` route, `SAMPLE_PRODUCTS` stripped from client JS via `src/lib/i18n/localized.ts`, `useSyncExternalStore` wishlist store, dynamic `ProductZoomModal`, lazy `@sentry/nextjs`, normalized/bounded cache keys, SQL `fn_search_published_product_ids` `12.99 ms` exec; Mobile Perf `90–97`, Desktop `/en` `83` and Lab TBT `217–402 ms` accepted for Phase 7 with post-launch optimization backlog)
- [x] Execute `10`-VU `k6` calibration (`p50=9.88ms`, `p95=52.51ms`, `p99=88.26ms`, `0%` unexpected errors) and record `50`-VU `p(95)` threshold failure (`1206.27ms`, `84` HTTP `429`s, `0%` unexpected errors, exit `99`) as an **accepted limitation** under owner-revised local-store requirements; mandatory `100` / `500` / `1,000`-VU stress testing removed (no Docker/WSL2 installation needed)
- [x] Execute isolated PostgreSQL encrypted backup & restoration drill (`sjw_phase5_restore_verify`, AES-256-GCM + SHA-256 verified, `22` tables / `31` products / `42` RLS policies / `1` profile restored cleanly, measured RTO `215.72s`, Auth & off-Cloudinary media binaries documented as pre-launch DR prerequisites, `CRON_SECRET` marked unused)
- [x] Close Phase 6 under revised business requirements and proceed to Phase 7 deployment planning (final live business content UAT & launch sign-off tracked under Phase 7 pre-launch gate)

## Owner-Friendly Admin Panel Redesign (Local Only — Pending Push Approval)
- [x] Implement 6-item sidebar (`Overview`, `Jewellery`, `Media library`, `Website content`, `Metal rates`, `Business settings` + `Help & support` / `Sign out`) and warm ivory/gold/charcoal design system (`Playfair Display` + `Inter`)
- [x] Redesign Overview dashboard with compact hero (`logo-emblem.webp`), 4 live summary cards, quick actions, recent jewellery/photos, and plain-English activity
- [x] Redesign Jewellery management (visual card grid default, compact bulk table toggle, Search + Category + collapsible Filters, grouped sub-tabs, `Load more`) and simplified 5-section Add/Edit form (collapsible Advanced options, unsaved-changes guard)
- [x] Redesign Media library (multi-file upload with per-file progress & retry, Search/type/usage filters, slide-over detail drawer showing where used, safe delete)
- [x] Group Website content (`Homepage | Website pages | Menu | Reviews | Translations`), simplify Metal rates & Business settings (+ 6-card Advanced settings hub), clean stale Phase-5 text, and add `/admin/help`
- [x] Verify `lint` (`0/0`), `typecheck` (`0`), `61/61` Vitest (`RUN_LIVE_SUPABASE=true`), `107/107` production build, `23/23` Playwright E2E (`320–1440px` zero overflow, `axe-core` WCAG 2.2 AA), clean DB state (`31/31` published products, sole owner restored), and capture desktop/mobile screenshots
- [ ] Owner visual review & approval before pushing redesigned admin panel to GitHub / deploying to Vercel

## Phase 7 — Production Deployment (`prompts/07-deployment.md`)
- [ ] Verify commercial production hosting plan (non-Hobby Vercel), custom domain, and HTTPS
- [ ] Configure GitHub Actions CI/CD (lint, typecheck, test, build)
- [ ] Provision production Supabase, run migrations, configure TOTP MFA owner account & production secrets
- [ ] Purge all dev/sample data; publish verified owner inventory, media, reviews, and Wanaparthy settings
- [ ] Activate GA4, Google Search Console sitemap submission, Sentry, uptime monitoring, and daily encrypted backups
- [ ] Verify production smoke checks, rollback readiness, and complete business owner handover
