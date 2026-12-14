# System Architecture — Srinivasa Jewellery & Works

**Requirement Coverage:** `REQ-BUS-001`..`005`, `REQ-SEC-001`, `REQ-PRF-001`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 25–26, 36

---

## 1. Architectural Style (`[CONFIRMED]`)

Srinivasa Jewellery & Works uses a **modular monolithic Next.js App Router architecture** hosted on Vercel, backed by Supabase (PostgreSQL + Auth) and Cloudinary (Media Storage & CDN).

**Explicit Anti-Bloat Constraints:**
- Do **not** introduce Express, Django, separate REST microservices, Kubernetes, Redis, or dedicated VPS infrastructure unless a verified performance/scaling bottleneck later demonstrates necessity.
- Avoid internal HTTP round-trips from Next.js Server Components to `/api/*` endpoints; Server Components call `src/server/services/*` directly.

---

## 2. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Clients
        Pub["Public Visitors (Mobile / Tablet / Desktop)"]
        Owner["Business Owner (Admin Browser + TOTP MFA)"]
    end

    subgraph Edge["Vercel Hosting & Edge CDN"]
        MW["Next.js Request Interceptor (src/proxy.ts or src/middleware.ts: next-intl + /admin auth/MFA guard)"]
        RSC["Next.js App Router (Server Components & Public Pages)"]
        API["Route Handlers (/api/*) & Server Actions"]
    end

    subgraph Core["Modular Backend Services (src/server)"]
        SVC["Services (Catalogue, Content, Translation, Import, Analytics)"]
        REPO["Repositories (Typed Supabase Queries + Zod Validation)"]
    end

    subgraph Data["Managed Data & Media"]
        PG["Supabase PostgreSQL + RLS"]
        Auth["Supabase Auth (Single Owner + TOTP MFA)"]
        CLD["Cloudinary (Images, Videos, Responsive CDN)"]
    end

    subgraph External["External Integrations"]
        WA["WhatsApp Deep Links (wa.me)"]
        GEM["Gemini API (Server-side Telugu Drafts)"]
        GA["Google Analytics 4 & Data API"]
        SEN["Sentry Error Monitoring"]
    end

    Pub --> MW --> RSC
    Pub --> MW --> API
    Pub -.->|"Wishlist in localStorage"| Pub
    Pub -->|"Enquiry Click"| WA

    Owner --> MW --> API
    RSC --> SVC --> REPO --> PG
    API --> SVC
    MW --> Auth
    API --> Auth
    Owner -->|"Signed Upload"| CLD
    SVC -->|"Signed Params / Asset Cleanup"| CLD
    SVC --> GEM
    SVC --> GA
    RSC --> SEN
    API --> SEN
```

---

## 3. Application Layering (`src/`)

| Layer | Directory | Responsibility |
|---|---|---|
| **Request Routing & Guards** | `src/proxy.ts` (Next.js 16+) or `src/middleware.ts` (Next.js 15) | Selected per installed Next.js + `next-intl` compatibility; routes `/` -> `/en`, excludes `/admin` & `/api` from `next-intl` locale rewriting, and enforces Supabase Auth + `aal2` MFA on `/admin` |
| **Routing & UI** | `src/app/[locale]/...` | Public bilingual SSR/ISR pages; metadata, JSON-LD, 404/redirect handling |
| **Admin UI** | `src/app/admin/...` | English-only protected CMS/catalogue dashboard (`dynamic = 'force-dynamic'`) |
| **API Endpoints** | `src/app/api/...` | Public JSON pagination/search endpoints + protected `/api/admin/*` endpoints |
| **Feature Modules** | `src/features/*` | Domain UI & client hooks (`catalogue`, `search`, `wishlist`, `content`, `media`, `imports`, `analytics`) |
| **Shared Components** | `src/components/*` | `layout`, `homepage`, `products`, `collections`, `admin`, `animations`, `ui` (`shadcn/ui`) |
| **Server Layer** | `src/server/{actions,services,repositories}` | Auth/MFA enforcement, business rules, cache invalidation, DB queries |
| **Adapters & Libs** | `src/lib/*` | `supabase`, `cloudinary`, `gemini`, `auth`, `validation` (Zod), `seo` |
| **Localization** | `src/i18n/*`, `src/messages/{en,te}.json` | `next-intl` configuration & static UI translations |

---

## 4. Request, Caching & Revalidation Flow

```mermaid
sequenceDiagram
    participant Visitor
    participant Cache as Next.js Data Cache / CDN
    participant Service as Catalogue Service
    participant DB as Supabase PostgreSQL
    participant Admin as Owner (Admin Panel)

    Visitor->>Cache: GET /en/jewellery/gold
    alt Cache Hit
        Cache-->>Visitor: Cached SSR HTML / JSON
    else Cache Miss
        Cache->>Service: getPublishedProducts(filters)
        Service->>DB: Parameterized query (status='published' AND is_archived=false)
        DB-->>Service: Rows (no price fields)
        Service-->>Cache: Store tagged ('catalogue', 'material:gold')
        Cache-->>Visitor: Rendered page
    end

    Admin->>Service: Publish / Update / Archive Product
    Service->>DB: Transactional update + audit_log insert
    Service->>Cache: revalidateTag('catalogue') + revalidatePath(...)
```

### Caching Rules (`[PROPOSED]`)
- **Public Catalogue & Content:** Cached using Next.js `unstable_cache` / cache tags (`catalogue`, `product:<slug>`, `homepage`, `metal-rates`, `navigation`, `pages`, `reviews`, `site-settings`).
- **Search & Multi-Filter Queries:** Dynamic or short-TTL (`60s`) server queries via `GET /api/products` and `GET /api/search` so filter combinations remain fresh and bounded.
- **Admin Routes & Endpoints:** Strictly `no-store` (`force-dynamic`), never cached at CDN or browser layer.
- **Targeted Revalidation:** Every admin publish, archive, restore, metal rate update, or CMS edit triggers exact `revalidateTag` / `revalidatePath` calls.

---

## 5. Server vs. Client Component Boundaries

| Boundary | Components | Rationale |
|---|---|---|
| **Server Components (Default)** | Page shells, Homepage sections, Catalogue initial render, PDP content & specs, JSON-LD, Static pages, Sitemap | Zero unnecessary JS shipped to mobile browsers; direct DB access; SEO completeness |
| **Client Components (`'use client'`)** | Mega menu interactive state, Search & filter controls, `Load More` button, PDP zoom/gallery, `localStorage` Wishlist hook/page, Motion wrappers, Admin forms & media uploader | Keeps JS bundle minimal while supporting rich interactivity |

---

## 6. Environment Isolation

Separate Supabase projects, Cloudinary folders/environments, and Vercel deployments MUST be maintained across:
1. **Development** (local + free-tier dev services)
2. **Preview / Staging** (GitHub PR previews + load/security test target)
3. **Production** (commercial hosting, verified business data, protected MFA credentials)
