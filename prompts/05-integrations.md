# Phase 5 Prompt — Integrations, Imports, Media, Remotion & Monitoring

**Phase Goal:** Integrate Cloudinary signed media, Gemini server-side Telugu draft translation, WhatsApp click analytics, CSV/Excel bulk import, SSRF-hardened authorized external importer, pre-rendered Remotion video compositions, GA4 + Search Console + Sentry, and automated backup scripts.

## Required Pre-Reading
- `AGENTS.md`
- `docs/owner-decisions.md`
- `docs/media-management.md`
- `docs/security-checklist.md`
- `docs/seo-strategy.md`
- `docs/backup-recovery.md`
- `docs/api-specification.md`

## Scope & Tasks
1. **Cloudinary (`src/lib/cloudinary/`):**
   - Implement `POST /api/admin/media/sign` with format/size/role validation and rate limiting.
   - Wire Admin Media Library & Product uploader to direct signed uploads + safe deletion (`cloudinary.uploader.destroy`) after DB reference verification.
   - Configure responsive Cloudinary delivery URLs (`f_auto`, `q_auto`, thumbnails 30–100 KB, display 100–300 KB, zoom 300–800 KB) and enforce restricted `images.remotePatterns` (`https://res.cloudinary.com/<cloud_name>/**`) in `next.config.ts`.
2. **Gemini API Translation (`src/lib/gemini/`, `POST /api/admin/translate`):**
   - Implement server-side Telugu jewellery translation drafts with rate limiting, error/quota fallback, and human-review requirement (`is_ai_draft = true`, `is_approved = false` until saved by owner).
3. **WhatsApp & GA4 (`src/features/analytics/`):**
   - Wire configurable WhatsApp number from `site_settings` across all PDP/floating/contact CTAs.
   - Implement GA4 client event tracking using the 8 standardized events (`page_view`, `view_item`, `view_category`, `view_collection`, `search`, `add_to_wishlist`, `whatsapp_click`, `language_switch`) with zero PII/prices + privacy/consent handling.
   - Implement `GET /api/admin/analytics` using GA4 Data API with server-side service account credentials.
   - Verify CSP headers allow required GA4 (`https://www.googletagmanager.com`, `*.google-analytics.com`), Google Maps (`https://www.google.com`), Cloudinary (`https://res.cloudinary.com`, `https://api.cloudinary.com`), Supabase, and Sentry origins per `docs/security-checklist.md`.
4. **CSV/Excel Bulk Import & Authorized Data Importer (`src/features/imports/`, `scripts/importer/`):**
   - Parse `.csv`/`.xlsx` files, validate fields/types/units, detect duplicate SKUs, upload approved images to Cloudinary, save strictly as `draft`, and store detailed report in `import_jobs`.
   - Implement SSRF-hardened external importer (`cheerio` / `playwright`) restricted strictly to explicit allowlisted, permission-verified URLs; enforce `https://`, private-IP DNS blocking, source rate limits, HTML sanitization, and background/local CLI workflow (`scripts/importer/`) for long jobs.
5. **Remotion Promotional Videos (`remotion/`):**
   - Implement offline Remotion compositions for logo reveal, gold/platinum/bridal showcases; render compressed MP4/WebM + poster assets for Cloudinary hosting. Enforce `is_ai_generated` disclosure rules.
6. **Sentry, Search Console & Backups:**
   - Configure Sentry (`@sentry/nextjs`) without leaking PII/secrets.
   - Verify Google Search Console metadata/verification tag hooks.
   - Create `scripts/backup/` encrypted `pg_dump` + media manifest export scripts and GitHub Actions/cron workflow templates.

## Verification & Exit Gate
- Test signed upload, translation draft failure fallback, bulk CSV import (`draft` output + duplicate detection), SSRF URL rejection tests, and GA4/Sentry event payloads.
- Run ESLint, `tsc --noEmit`, Vitest, and `npm run build`.
- Update `docs/task.md` and stop for human approval before Phase 6.
