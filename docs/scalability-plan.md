# Scalability & Performance Plan — Srinivasa Jewellery & Works

**Requirement Coverage:** `REQ-PRF-001`, `REQ-SCL-001`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 32–33

---

## 1. Capacity Baseline & Proposed Performance Targets

- **Initial Catalogue Size:** `100–500` products (`REQ-BUS-002`).
- **Media Delivery:** Cloudinary CDN (`f_auto`, `q_auto`, responsive `srcset`) offloads all image/video bandwidth from Next.js server functions.

| Metric | Target (`[PROPOSED]`) | Measurement Tool |
|---|---|---|
| Largest Contentful Paint (LCP) | `<= 2.5 s` | Lighthouse / PSI / CrUX |
| Interaction to Next Paint (INP) | `<= 200 ms` | Lighthouse / PSI / CrUX |
| Cumulative Layout Shift (CLS) | `<= 0.1` | Lighthouse / PSI / CrUX |
| Lighthouse Performance (Lab) | `>= 90` | Lighthouse CI (Mobile & Desktop) |
| Catalogue API p95 Latency | `< 500 ms` | k6 (under agreed normal load) |
| HTTP Request Error Rate | `< 1%` | k6 load tests |

*Note:* Targets above are acceptance benchmarks; real-user CrUX metrics will be evaluated post-launch once sufficient traffic accumulates.

---

## 2. Database & Application Optimization Controls

1. **PostgreSQL Indexing:** Composite covering indexes on `(status, is_archived, material_id, category_id, availability_status, published_at DESC, id DESC)`, `(purity_code, weight_grams)`, plus `pg_trgm` / GIN full-text indexes.
2. **Connection Pooling:** Use Supabase Transaction Pooler (Supavisor) for serverless Next.js functions to avoid exhausting direct Postgres connection limits under concurrency spikes.
3. **Cache Layering:** Public homepage, categories, collections, metal rates, and PDP shells use tagged Next.js Data Cache (`revalidateTag`) + Vercel Edge CDN; zero full-catalogue browser downloads.
4. **Bundle Discipline:** Server Components default; lazy-load PDP zoom modal, Remotion/promo videos (`preload="none"`), and non-critical drawers.

---

## 3. Authorized `k6` Load Testing Protocol (`REQ-SCL-001`)

> **Policy Guardrail:** Load tests MUST run **only** against authorized staging/test environments within provider Terms of Service. **Do not claim free hosting tiers support 500 or 1,000 concurrent users without measured test evidence.**

### 3.1 Load Tiers (`tests/load/`)
1. **Tier 1:** `100` concurrent Virtual Users (VUs) — sustained 5 minutes.
2. **Tier 2:** `500` concurrent VUs — ramp & sustained 5 minutes.
3. **Tier 3:** `1,000` concurrent VUs — ramp & peak stress 3–5 minutes.

### 3.2 Realistic Traffic Mix (`[PROPOSED]`)
- `35%` Homepage (`GET /en` or `/te`)
- `30%` Catalogue & Filtered Listings (`GET /en/jewellery`, `GET /api/products?material=gold&purity=22K&page=1`)
- `20%` Product Details (`GET /en/product/[slug]`)
- `15%` Search & `Load More` (`GET /api/search?q=necklace&page=2`)

### 3.3 Observed Telemetry & Bottleneck Escalation
Record for each tier:
- p50 / p95 / p99 response times and RPS.
- HTTP 4xx/5xx error rate (including `429` rate limits or Supabase connection saturation).
- Supabase CPU, memory, and active connection pool count.
- Vercel Edge cache hit ratio vs. origin function invocations and Cloudinary bandwidth.

**Action Rule:** If Tier 2 (`500 VUs`) or Tier 3 (`1,000 VUs`) exceeds `< 500ms` p95 or `1%` error rate due to free-tier quotas or DB connection ceilings, document the exact bottleneck and upgrade the production hosting/Supabase tier before launch.
