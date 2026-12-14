# Testing & Quality Assurance Plan — Srinivasa Jewellery & Works

**Requirement Coverage:** All `REQ-*` verification gates  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 38, 45

---

## 1. Test Pyramid & Tooling (`[PROPOSED]`)

| Test Layer | Tooling | Directory | Cadence |
|---|---|---|---|
| **Static Checks** | ESLint, `tsc --noEmit`, `npm audit` | Root | Every PR / Commit |
| **Unit Tests** | Vitest | `tests/unit/` | Every PR / Phase |
| **Integration Tests** | Vitest (API handlers, Zod, RLS, services) | `tests/integration/` | Phase 3–6 & CI |
| **End-to-End & Responsive** | Playwright (`375px`, `768px`, `1440px`) | `tests/e2e/` | Phase 2, 4, 6 |
| **Accessibility** | `@axe-core/playwright` + manual keyboard audit | `tests/e2e/` | Phase 2, 6 |
| **SEO & Rich Results** | Playwright assertions + Lighthouse SEO + Schema Validator | `tests/e2e/` | Phase 6 |
| **Performance** | Lighthouse CI / PageSpeed Insights | Staging | Phase 6 |
| **Load & Scalability** | k6 (100, 500, 1,000 VUs) | `tests/load/` | Phase 6 (Staging only) |
| **Security** | OWASP ZAP + custom SSRF/Auth/RLS/Price-leak checks | Staging | Phase 6 |

---

## 2. Functional & Admin Test Scenarios

### 2.1 Public Storefront Suite (Playwright)
- Mega menu opens via hover, click, and keyboard (`Enter`/`Escape`); category thumbnails load.
- Homepage renders all enabled sections; metal rates appear **only** in the announcement bar with timestamp.
- Search (title, SKU, material, category, description) + combining 7 filters updates URL params and results accurately.
- `Load More` appends next 24 items cleanly with zero duplicates; loading skeletons, empty state, and error retry state verified.
- PDP gallery (1–5 images, zoom modal, optional video), non-empty specs only, hidden prices verified, WhatsApp URL encodes exact title + SKU + URL.
- Wishlist adds/removes items, persists across hard reload, batches `> 50` IDs cleanly via `GET /api/products?ids=...`, and safely handles archived/unpublished items on `/[locale]/wishlist`.
- Language toggle switches cleanly between `/en/...` and `/te/...`; missing Telugu fallback triggers safe notice + `noindex` + symmetrical omission of `hreflang="te"`.

### 2.2 Admin Panel Suite (Playwright + Vitest)
- Public `/admin` signup blocked; unauthenticated or non-MFA (`aal1`) user redirected/rejected (`401`/`403`) on `/admin` and `/api/admin/*`.
- TOTP MFA verification grants access to all 20 English-only admin modules.
- Product create -> dynamic specs -> upload/reorder/primary image (max 5 images, max 1 video enforcement) -> Gemini Telugu draft + manual edit -> Preview -> Publish -> Archive -> Restore.
- Metal rate validation rejects `<= 0` or non-numeric values; appends history row; updates homepage bar.
- CSV/Excel bulk import & authorized external importer stage items strictly as `draft`, skip duplicate SKUs, and generate validation report.

---

## 3. Security, Accessibility & SEO Verification Gates

- **Security:**
  - Verify zero price fields in DOM, `/api/products`, `/api/search`, `/api/products/[slug]`, and JSON-LD.
  - Verify RLS blocks `draft` and `archived` products from `anon` Supabase client, internal columns (`updated_by`, `notes`, `source_reference`, `usage_permission`) are not publicly exposed, and unauthenticated `?preview=1` returns HTTP 404.
  - Verify SSRF guard rejects `http://127.0.0.1`, `http://169.254.169.254`, private IPs, and non-allowlisted domains.
  - Run OWASP ZAP baseline/active scan against authorized staging environment (**0 critical/high vulnerabilities**).
- **Accessibility:** `axe-core` scan passes with **0 critical or serious violations** on Home, Listing, PDP, Wishlist, Contact, and Admin pages in both `en` and `te`.
- **SEO:** Verify `sitemap.xml`, `robots.txt`, canonicals, `hreflang`, 404 on unpublished/invalid slugs, 301/308 on changed slugs, and valid JSON-LD.

---

## 4. Backup Drill & User Acceptance Testing (UAT)

- **Backup Restoration Drill:** Restore staging DB from daily backup + verify media manifest consistency within RTO (<= 4h) and RPO (<= 24h) before launch.
- **UAT Sign-Off:** Business owner verifies actual Wanaparthy store info, WhatsApp flow on real mobile phone, Telugu copy accuracy, and published inventory before Phase 7 production launch.
