# Phase 3 Prompt — Backend, Database, Auth & Caching

**Phase Goal:** Configure Supabase PostgreSQL, apply versioned migrations and RLS policies, implement single-owner Authentication + TOTP MFA, build the typed service/repository layer, expose public & admin APIs with targeted cache revalidation, and replace Phase 2 sample data with live database queries.

## Required Pre-Reading
- `AGENTS.md`
- `docs/owner-decisions.md`
- `docs/database-schema.md`
- `docs/api-specification.md`
- `docs/system-architecture.md`
- `docs/security-checklist.md`

## Scope & Tasks
1. Install `@supabase/supabase-js` and `@supabase/ssr`. Configure `src/lib/supabase/{client,server,admin}.ts` ensuring `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only.
2. Create versioned SQL migrations in `supabase/migrations/` implementing:
   - All 21 core tables + `slug_redirects` from `docs/database-schema.md`.
   - Constraints, unique SKU/slug, partial unique owner index, trigger enforcing max 5 images + 1 optional video per product, composite & `pg_trgm` / GIN search indexes.
   - `is_verified_owner()` helper (`SET search_path = public, pg_temp`, `EXECUTE` revoked from `PUBLIC` and granted to `authenticated`), `fn_set_updated_at()` triggers, `media_library(id, resource_type)` composite FK validation, and strict RLS policies on all 22 tables (public reads restricted to `published` & `is_archived = false`; internal admin columns protected via column-level grants or `security_invoker = true` public views; admin tables locked).
3. Create `supabase/seed.sql` seeding the 5 materials, 13 initial categories, 7 initial collections, initial `attribute_definitions` & `category_attributes`, predefined `homepage_sections`, legal/static `pages`, and initial `site_settings` placeholders.
4. Implement single-owner Supabase Auth + TOTP MFA enforcement (`aal2`) in `src/lib/auth/` and the Next.js request interceptor (`src/proxy.ts` or `src/middleware.ts`, matching Phase 1's verified Next.js + `next-intl` setup) for `/admin` and `/api/admin/*`. Verify public admin registration is disabled.
5. Implement Zod schemas (`src/lib/validation/`) and modular `src/server/repositories/*` + `src/server/services/*` (never returning price fields publicly).
6. Implement public Route Handlers (`GET /api/products` including batch `ids` <= 50 UUIDs for wishlist, `/api/products/[slug]`, `/api/search`, `/api/categories`, `/api/collections`, `/api/metal-rates`) and core `/api/admin/*` CRUD handlers with `audit_logs` writes.
7. Implement Next.js `unstable_cache` tags and `revalidateTag` invalidation helpers, secure uncached admin preview handling (`/[locale]/product/[slug]?preview=1` requiring owner + `aal2` or returning `404`), `src/app/sitemap.ts` & `hreflang` symmetry for untranslated Telugu items, `src/app/robots.ts`, HTTP `404` on invalid/unpublished products, and `301`/`308` on `slug_redirects`.
8. Integrate all Phase 2 public pages with live server-side DB services (removing hardcoded sample product dependencies from public routes).

## Verification & Exit Gate
- Apply migrations to dev Supabase and verify RLS with an `anon` client test (confirming `draft` & `archived` items are inaccessible).
- Run Vitest unit & integration tests (Zod, filter query builder, auth/MFA guard, zero-price response check), ESLint, `tsc --noEmit`, and `npm run build`.
- Update `docs/task.md` and stop for human approval before Phase 4.
