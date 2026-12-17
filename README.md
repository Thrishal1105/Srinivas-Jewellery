# Srinivas Jewellery & Works

A premium, bilingual (English & Telugu), catalogue-based jewellery discovery and WhatsApp enquiry platform for **Srinivas Jewellery & Works** (Wanaparthy, Telangana, India), developed by **AutomateZero** using Google Antigravity.

> **Project Status:** Phase 5 — External Integrations, Media, Imports, Remotion & Monitoring Implemented & Verified (`jxkpxtvyqkxfoynxzrkm.supabase.co`, `REQUIRE_LIVE_DB=true`: migrations `0001`–`0010` synced with atomic `fn_admin_save_product`, `next.config.ts` CSP/security headers, Cloudinary signed media pipeline, Gemini Telugu draft translator, CSV/`read-excel-file` & SSRF-hardened external importer, GA4 8-event Consent Mode v2 + Data API + Search Console hook, PII-scrubbed Sentry `@sentry/nextjs`, offline `remotion/` showcase compositions, and encrypted `pg_dump` backup script/workflow; `52/52` Vitest, `20/20` Playwright + `axe-core` E2E, `107/107` production build, ESLint, TypeScript & `0`-vulnerability `npm audit` passed; `NEXT_PUBLIC_ALLOW_INDEXING=false`; awaiting Phase 5 approval before Phase 6 testing & optimization).
> **Authoritative Sources:** [AGENTS.md](./AGENTS.md), [docs/source-requirements.md](./docs/source-requirements.md), and [docs/owner-decisions.md](./docs/owner-decisions.md).

---

## 1. Confirmed Project Scope

- **Business Model:** Dynamic jewellery catalogue with individual and general **WhatsApp enquiries**.
- **Jewellery Types:** Gold, Silver, Platinum, Diamond, and Artificial Jewellery.
- **Catalogue Scale:** 100–500 initial products, with dynamic type-specific specifications, search, multi-facet filters, and server-side `Load More` pagination.
- **Pricing Policy:** Product prices are **strictly hidden** across the public UI, public APIs, and structured data (`Price on Enquiry`).
- **Languages:** Public site in **English (`en`, default)** and **Telugu (`te`)** with AI-assisted, human-reviewed translations; **Admin Panel is English-only**.
- **Customer Convenience:** Browser `localStorage` wishlist without customer accounts or database storage.
- **Metal Rates:** Manually updated 22K gold, 24K gold, and silver rates (INR) displayed **only** in the homepage announcement bar with an explicit last-updated timestamp.
- **Administration:** Single business-owner admin panel protected by Supabase Auth + TOTP MFA, supporting draft/preview/publish/archive/restore workflows, predefined CMS homepage sections, media management, CSV/Excel bulk import, authorized external data importing, and audit logging.

### Explicitly Out of Scope (Initial Release)

Online payment gateways, shopping carts, checkout flows, customer registration/login, order management/tracking, shipping integration, multiple admin accounts, exact inventory quantity tracking, automatic metal-rate APIs, a dedicated public metal-rate page, a freeform drag-and-drop website builder, multi-vendor marketplace features, native mobile apps, and speculative future features.

---

## 2. Proposed Technical Stack (Baseline)

| Layer | Proposed Technology |
|---|---|
| Framework | Next.js (App Router, Modular Monolith), TypeScript |
| Styling & UI | Tailwind CSS, shadcn/ui, Lucide React |
| Animations & Video | Motion (UI), Remotion + Google Flow/Veo (pre-rendered promotional videos) |
| Database & Auth | Supabase PostgreSQL (with RLS), Supabase Auth (TOTP MFA), Supabase JS |
| Media Storage & CDN | Cloudinary (signed uploads, responsive WebP/AVIF/MP4/WebM) |
| Localization & AI | `next-intl` (`en`, `te`), Gemini API (server-side translation drafts) |
| Validation & Forms | Zod, React Hook Form |
| Data Ingestion | Node.js, Cheerio / Playwright (authorized sources only) |
| Observability & SEO | Google Analytics 4 + Data API, Google Search Console, Sentry |
| Testing & QA | Vitest, Playwright, axe-core, Lighthouse / PSI, k6, OWASP ZAP |
| Hosting & CI/CD | GitHub, GitHub Actions, Vercel (Commercial plan for production) |

---

## 3. Target Repository Layout (Proposed)

Created progressively per approved implementation phase:

```text
srinivasa-jewellery/
├── AGENTS.md                  # AI development rules (preserved)
├── README.md                  # This overview
├── .env.example               # Environment variable placeholders (Phase 1)
├── src/                       # Next.js App Router source (Phases 1–5)
├── remotion/                  # Promotional video compositions (Phase 5)
├── supabase/                  # SQL migrations and seed data (Phase 3)
├── scripts/                   # Importer, backup, and seed scripts (Phases 3–5)
├── tests/                     # Unit, integration, E2E, and k6 load tests (Phases 1–6)
├── assets/brand-originals/    # Non-public archive of owner-uploaded original JPGs
├── public/                    # Static optimized assets (Phase 1+)
├── docs/                      # Complete Phase 0 technical documentation
├── prompts/                   # Phase-specific Antigravity execution prompts (01–07)
└── .github/workflows/         # CI/CD pipelines (Phase 7)
```

---

## 4. Documentation Index

### Core Specifications & Design
- [docs/source-requirements.md](./docs/source-requirements.md) — Consolidated business requirements source of truth.
- [docs/owner-decisions.md](./docs/owner-decisions.md) — Binding owner-confirmed brand identity (`Srinivas Jewellery & Works`) and BIS Hallmark / `22K (916) Gold` amendments.
- [docs/project-requirements.md](./docs/project-requirements.md) — Requirement IDs (`REQ-*`), traceability matrix, confirmed vs. proposed vs. unresolved items, and out-of-scope registry.
- [docs/feature-specification.md](./docs/feature-specification.md) — Detailed functional specs for all public features, routes, filters, PDP, WhatsApp, wishlist, metal rates, and i18n.
- [docs/ui-ux-guidelines.md](./docs/ui-ux-guidelines.md) — Mixed dark cinematic & ivory design system, typography, animations, responsiveness, and WCAG 2.2 AA accessibility.

### Architecture, Data & Admin
- [docs/system-architecture.md](./docs/system-architecture.md) — Modular monolithic Next.js architecture, diagrams, rendering boundaries, and caching/revalidation strategy.
- [docs/database-schema.md](./docs/database-schema.md) — PostgreSQL DDL for 21+ tables, constraints, indexes, ERD, and RLS policies.
- [docs/api-specification.md](./docs/api-specification.md) — Public & admin Route Handlers, Server Actions, Zod contracts, rate limits, and error schemas.
- [docs/admin-panel.md](./docs/admin-panel.md) — Specifications for all 20 English-only admin modules, workflows, and permissions.
- [docs/media-management.md](./docs/media-management.md) — Cloudinary signed uploads, metadata, optimization targets, and Remotion/Veo video guidelines.

### Security, SEO, Testing & Operations
- [docs/security-checklist.md](./docs/security-checklist.md) — Auth, TOTP MFA, RLS, XSS/CSRF/SSRF/SQLi controls, headers, CSP, and OWASP ZAP verification.
- [docs/seo-strategy.md](./docs/seo-strategy.md) — Bilingual metadata, `hreflang`, sitemap, `robots.txt`, JSON-LD structured data, and Wanaparthy local SEO.
- [docs/testing-plan.md](./docs/testing-plan.md) — Unit, integration, E2E, accessibility, security, performance, scalability, and UAT test gates.
- [docs/scalability-plan.md](./docs/scalability-plan.md) — Performance budgets, k6 load testing at 100 / 500 / 1,000 concurrent VUs, and scaling triggers.
- [docs/backup-recovery.md](./docs/backup-recovery.md) — Backup schedules, 30-day retention, RPO/RTO targets, and restoration runbooks.
- [docs/deployment-guide.md](./docs/deployment-guide.md) — GitHub Actions CI/CD, environment isolation, production rollout, monitoring, and rollback.
- [docs/cost-estimation.md](./docs/cost-estimation.md) — Development free-tier targets vs. commercial production planning estimates.

### Planning & Phase Prompts
- [docs/implementation-plan.md](./docs/implementation-plan.md) — Master Phases 0–7 engineering plan, dependencies, and effort estimates.
- [docs/task.md](./docs/task.md) — Persistent checklist tracking progress across Phases 0–7.
- Phase Prompts:
  - [prompts/01-project-setup.md](./prompts/01-project-setup.md)
  - [prompts/02-frontend.md](./prompts/02-frontend.md)
  - [prompts/03-backend.md](./prompts/03-backend.md)
  - [prompts/04-admin-panel.md](./prompts/04-admin-panel.md)
  - [prompts/05-integrations.md](./prompts/05-integrations.md)
  - [prompts/06-testing.md](./prompts/06-testing.md)
  - [prompts/07-deployment.md](./prompts/07-deployment.md)

---

## 5. Development Workflow Rules

1. Development proceeds **one approved phase at a time** (Phase 0 -> Phase 7).
2. Read [AGENTS.md](./AGENTS.md) and relevant `docs/` before starting any phase.
3. Never commit real secrets, fabricate business/review/product data, or claim production readiness without verified test evidence.
4. Keep [docs/task.md](./docs/task.md) updated after completing tasks and obtain human approval before moving to the next phase.
