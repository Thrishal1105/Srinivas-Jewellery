# Phase 4 Prompt — Admin Panel

**Phase Goal:** Build the secure, English-only, responsive Admin Panel covering all 20 modules specified in `docs/admin-panel.md`, including single-owner MFA security, product lifecycle workflows, dynamic specifications, CMS management, and audit logs.

## Required Pre-Reading
- `AGENTS.md`
- `docs/owner-decisions.md`
- `docs/admin-panel.md`
- `docs/database-schema.md`
- `docs/api-specification.md`
- `docs/security-checklist.md`

## Scope & Tasks
1. Install `react-hook-form` and `@hookform/resolvers` (plus `@tanstack/react-table` or clean shadcn/ui table components if needed).
2. Implement `/admin/login`, `/admin/forgot-password`, `/admin/mfa-verify`, and responsive English-only `/admin` layout shell (`X-Robots-Tag: noindex, nofollow`, `force-dynamic`).
3. Implement all 20 Admin Modules via Server Actions & `/api/admin/*`:
   - **1. Dashboard:** Inventory counts, recent audit logs, and analytics placeholder/slot ready for Phase 5 GA4 Data API.
   - **2. Product Management:** List/search/filter, Create/Edit form with dynamic specs determined by selected Material & Category, 1–5 image ordering & primary selection, 0–1 video, Telugu editing (with Phase 5 Gemini hook slot), secure Preview mode (`?preview=1` bypassing cache, enforcing server-side owner + `aal2` MFA or returning `404`, `noindex`), Publish, Archive, Restore, and bulk status updates.
   - **3–5. Materials, Categories & Collections:** Full CRUD, mega-menu category thumbnails, dynamic attribute bindings.
   - **6. Media Library UI:** Browse `media_library`, edit alt text/permission metadata, safe-delete reference checks.
   - **7–10. Homepage, Pages, Navigation & Translations:** Edit/reorder/toggle predefined `homepage_sections`, edit bilingual pages (`about`, `services`, `contact`, `privacy-policy`, `terms`), manage mega-menu/footer links, and review missing Telugu translations.
   - **11. Metal Rate Management:** Manual entry for 22K Gold, 24K Gold, Silver (INR, `per_gram`, > 0 validation) + historical log table.
   - **12. Customer Reviews:** Manage genuine reviews (`source` & `permission_verified` required) + Google review link.
   - **13–15. Bulk Import, External Importer & Analytics UI:** Admin UI views wired to `import_jobs` (full external/file parsers completed in Phase 5).
   - **16–20. SEO Management, Business Settings, Admin Security (TOTP MFA setup), Activity Logs, and Backup & Recovery Docs UI.**

## Prohibitions
- Keep `/admin` strictly English-only.
- Never allow multiple admin accounts or public registration.
- Never allow imported or unverified records to bypass `draft` review.

## Verification & Exit Gate
- Verify unauthenticated and `aal1` requests to `/admin` and `/api/admin/*` are blocked.
- Run Playwright admin E2E tests (login+MFA mock/test, product create -> preview -> publish -> archive -> restore, metal rate update -> homepage bar reflection, homepage section reorder/toggle).
- Run ESLint, `tsc --noEmit`, Vitest, and `npm run build`.
- Update `docs/task.md` and stop for human approval before Phase 5.
