# Phase 7 Prompt — Production Deployment & Owner Handover

**Phase Goal:** Deploy the verified Srinivasa Jewellery & Works platform onto commercial production infrastructure with verified business data, custom domain + HTTPS, active monitoring, automated encrypted backups, and complete owner handover.

## Required Pre-Reading
- `AGENTS.md`
- `docs/deployment-guide.md`
- `docs/backup-recovery.md`
- `docs/cost-estimation.md`
- `docs/project-requirements.md` (Sections 4–5: Unresolved Dependencies & Production Acceptance Gate)

## Pre-Launch Gate (Verify All 28 Section 44 Inputs)
Confirm **all** manual inputs are supplied and verified before deploying to production:
- Business logo, final brand colours, verified business name, Wanaparthy address, phone, WhatsApp Business number, hours, Google Business Profile URL, Google Maps location, social links, verified services, verified purity/hallmark claims.
- Actual jewellery inventory (100–500 products), authorized product images/descriptions, store photos, genuine permission-verified customer reviews.
- Production Supabase, Cloudinary, Gemini, GA4, Search Console, GitHub, commercial Vercel hosting plan (NOT Vercel Hobby), custom domain, encrypted off-platform backup destination, and approved production budget.

## Scope & Tasks
1. **CI/CD & Hosting:** Configure `.github/workflows/` CI (lint, `tsc --noEmit`, Vitest, production build) and commercial Vercel production project + custom domain + HTTPS/HSTS.
2. **Production Data & Auth:** Run Supabase migrations on production DB; provision single-owner account with TOTP MFA enrolled and public signup disabled; configure production env secrets.
3. **Content Hygiene & Publish:** Verify zero test/placeholder products or sample business info remain; import/review/publish approved catalogue, metal rates, Wanaparthy settings, and bilingual pages.
4. **Monitoring, SEO & Backups:**
   - Verify GA4 real-time tracking, Admin Analytics widget, Sentry error alerts, and uptime monitor.
   - Verify domain and submit `https://<domain>/sitemap.xml` in Google Search Console.
   - Enable daily encrypted DB & media-manifest backups and confirm first backup artifact exists in off-primary storage.
5. **Post-Deploy Verification & Handover:**
   - Verify live production smoke suite (`en`/`te` pages, WhatsApp enquiry, Wishlist, Search/Filters/`Load More`, Admin MFA login, 404s, SSL/headers).
   - Verify documented rollback procedure and deliver owner admin/backup handbook.

## Exit Gate
- Confirm every criterion in `docs/project-requirements.md` Section 5 (`source-requirements.md` Section 45) passes with documented evidence.
- Update `docs/task.md` to 100% completion and deliver final Phase 7 Deployment & Handover Report.
