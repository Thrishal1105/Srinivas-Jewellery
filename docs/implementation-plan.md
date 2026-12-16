# Master Implementation Plan — Srinivas Jewellery & Works

**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 40–41, 44–46; [docs/owner-decisions.md](./owner-decisions.md)  
**Rule:** Development proceeds **strictly one approved phase at a time**. Stop and obtain owner/human approval at every phase boundary.

---

## 1. Phase Dependency Graph

```mermaid
flowchart TD
    P0["Phase 0: Documentation Generation (Current)"] --> P1["Phase 1: Project Setup (1-2 days)"]
    P1 --> P2["Phase 2: Frontend Development (4-6 days)"]
    P1 --> P3["Phase 3: Backend Development (3-5 days)"]
    P2 --> P3
    P3 --> P4["Phase 4: Admin Panel (5-8 days)"]
    P3 --> P5["Phase 5: Integrations (3-5 days)"]
    P4 --> P5
    P2 --> P6["Phase 6: Testing & Optimization (3-5 days)"]
    P4 --> P6
    P5 --> P6
    P6 --> P7["Phase 7: Production Deployment (1-2 days)"]
```

---

## 2. Phase-by-Phase Roadmap & Effort Estimates

> **[PROPOSED PLANNING ESTIMATE]:** Total estimated effort for Phases 1–7 is **20–33 working days**, excluding documentation preparation and external owner/vendor delays.

| Phase | Effort | Key Deliverables & Exit Criteria | Blocking Manual Inputs (Sec 44) |
|---|---|---|---|
| **Phase 0 — Documentation** | N/A | `README.md`, 17 `docs/*.md`, 7 `prompts/*.md`; full requirements traceability; zero code initialized. | None (placeholders documented) |
| **Phase 1 — Project Setup** | 1–2 days | Verify Node/npm/Git; Next.js App Router + TS + Tailwind + ESLint + `shadcn/ui`; folder layout; design tokens; `next-intl` (`en`/`te`); temp homepage; `.env.example`; Vitest smoke test; lint/typecheck/build pass. | None |
| **Phase 2 — Frontend** | 4–6 days | All 14 public routes; dark/ivory UI; header + accessible mega menu; 16 homepage sections; listings, search, 7 filters, 3 sorts, Load More; PDP + zoom + WhatsApp + `localStorage` wishlist; About/Services/Contact/Privacy/Terms; EN/TE static UI using clearly labelled sample data; Playwright responsive + axe checks. | Reference URLs (if custom); sample placeholders allowed |
| **Phase 3 — Backend** | 3–5 days | Supabase project; versioned SQL migrations (21 core + `slug_redirects`); RLS + `is_verified_owner()`; single-owner Supabase Auth + TOTP MFA; service/repository layer; public & admin Route Handlers + Zod; caching & `revalidateTag`; wire frontend from sample data to DB; Vitest integration tests. | Supabase dev account |
| **Phase 4 — Admin Panel** | 5–8 days | Responsive English-only Admin UI across all 20 modules (Dashboard, Products/Dynamic Specs/Workflow, Materials/Categories/Collections, Homepage/Pages/Nav, Media Library UI, Translations UI, Metal Rates, Reviews, Settings, Security/MFA, Audit Logs, Backup view); Playwright admin E2E. | None (uses dev Supabase) |
| **Phase 5 — Integrations** | 3–5 days | Cloudinary signed uploads + transforms; Gemini server-side Telugu drafts; WhatsApp click tracking; CSV/Excel bulk import; SSRF-hardened authorized external importer; Remotion/Veo pre-rendered videos; GA4 + Data API; Search Console config; Sentry; backup automation scripts. | Cloudinary account, Gemini key, GA4 property, authorized importer source URLs |
| **Phase 6 — Testing & Optimization** | 3–5 days | Full Playwright E2E (`en`/`te`, mobile/tablet/desktop); Vitest suite; OWASP ZAP security scan (0 critical/high); `axe-core` WCAG 2.2 AA; SEO/JSON-LD audit; Lighthouse optimization; authorized `k6` load tests (100/500/1,000 VUs); backup restoration drill; Owner UAT sign-off. | Staging env + owner UAT availability |
| **Phase 7 — Production Deployment** | 1–2 days | Commercial Vercel hosting + custom domain + HTTPS; GitHub Actions CI/CD; production Supabase migrations & env secrets; purge test data & publish verified owner inventory/media; activate GA4/GSC/Sentry/uptime/backups; rollback test & owner handover. | Remaining Section 44 inputs verified (Wanaparthy NAP confirmation, WhatsApp, genuine reviews, live inventory, authorized media, domain, commercial budget; business name & BIS/916 purity verified in `docs/owner-decisions.md`) |
