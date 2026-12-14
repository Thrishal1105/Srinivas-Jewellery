# Deployment Guide — Srinivasa Jewellery & Works

**Requirement Coverage:** `REQ-DEP-001`, `REQ-ANA-001`, `REQ-SEO-001`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 35, 37, 39, 45

---

## 1. CI/CD Pipeline Architecture

```mermaid
flowchart LR
    Dev["Local Dev (Google Antigravity)"] --> GH["GitHub Repository"]
    GH --> GHA["GitHub Actions (Lint, TypeScript, Unit/Int Tests, Build)"]
    GHA --> VP["Vercel Preview Deployment"]
    VP --> Stg["Staging Verification (E2E, axe-core, ZAP, k6)"]
    Stg --> Gate["Manual Owner & Agency Approval"]
    Gate --> Prod["Vercel Commercial Production + Custom Domain (HTTPS)"]
    Prod --> Ops["GA4 + Search Console + Sentry + Uptime + Backups"]
```

---

## 2. Environment Configuration (`.env.example` Template)

Create `.env.example` in Phase 1 with **placeholders only** (never commit real secrets):

| Variable | Visibility | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical production/staging origin (`https://...`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase publishable anon key (bounded by RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Only** | Admin/migration/import tasks (never exposed to browser) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public | Cloudinary cloud identifier |
| `CLOUDINARY_API_KEY` | **Server Only** | Cloudinary signed upload API key |
| `CLOUDINARY_API_SECRET` | **Server Only** | Cloudinary signature secret |
| `GEMINI_API_KEY` | **Server Only** | Server-side Telugu draft translation |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public | Google Analytics 4 measurement ID |
| `GA_PROPERTY_ID` | **Server Only** | GA4 property ID for Admin Analytics |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | **Server Only** | GA4 Data API service account |
| `GOOGLE_PRIVATE_KEY` | **Server Only** | GA4 Data API private key |
| `NEXT_PUBLIC_SENTRY_DSN` | Public | Sentry error capture endpoint |
| `SENTRY_AUTH_TOKEN` | **Server Only** | Source map upload in CI |
| `CRON_SECRET` | **Server Only** | Scheduled backup/maintenance endpoint bearer token |

---

## 3. Environment Separation & Hosting Compliance

- **Development & Staging:** May use free tiers (Vercel Preview/Dev, Supabase Free, Cloudinary Free, Sentry Free) within quota limits.
- **Production Commercial Rule:** **Vercel Hobby MUST NOT be used** for the live commercial Srinivasa Jewellery & Works website. Production must run on a commercial-eligible Vercel Pro (or equivalent commercial Next.js host) plan paired with appropriately sized Supabase & Cloudinary plans verified after Phase 6 load testing.

---

## 4. Production Deployment Steps (Phase 7)

1. **Pre-Flight Data Hygiene:** Purge all test products, sample placeholders, and unapproved media. Verify 100% of published products, store details, logo, WhatsApp number, and reviews are owner-approved.
2. **Database Migrations:** Run `supabase db push` / versioned migrations against production Supabase; verify RLS policies and single-owner profile + TOTP MFA enrollment.
3. **Production Environment Secrets:** Populate all production env vars securely in Vercel Production environment.
4. **Domain & HTTPS:** Bind verified custom domain, enforce HTTPS/HSTS, verify `www` <-> apex canonical redirect.
5. **Deploy & Verify:** Merge `main` after manual approval, verify CI pass, confirm `https://<domain>/en`, `/te`, `/sitemap.xml`, `/robots.txt`, `/admin` MFA login, WhatsApp deep link, and metal rate announcement bar.
6. **Observability & Search Console:** Confirm GA4 real-time events, Admin GA4 Data API widget, Sentry error alert routing, uptime monitor ping, and Google Search Console sitemap submission.
7. **Scheduled Backups:** Activate daily DB & media-manifest cron backups to encrypted off-site storage and confirm first successful backup artifact.
8. **Rollback Readiness:** Verify previous stable deployment SHA and documented rollback procedure (`docs/backup-recovery.md`).
