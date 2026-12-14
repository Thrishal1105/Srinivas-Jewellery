# Security Checklist & Threat Controls — Srinivasa Jewellery & Works

**Requirement Coverage:** `REQ-SEC-001`, `REQ-IMP-002`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 21, 29, 38

---

## 1. Authentication & Single-Owner Access Control

- [ ] **No Public Signup:** Supabase Auth sign-ups disabled in project settings; single owner provisioned manually.
- [ ] **Single-Owner DB Enforcement:** Unique partial index on `profiles(is_owner) WHERE is_owner = true`.
- [ ] **TOTP MFA Mandatory:** Owner enrolls TOTP authenticator app; Next.js Middleware & all `/api/admin/*` routes + Server Actions enforce `aal === 'aal2'`.
- [ ] **Session Hygiene:** `httpOnly`, `Secure`, `SameSite=Lax` cookies via `@supabase/ssr`; explicit idle/absolute session expiration & clean logout revoking refresh tokens.
- [ ] **Password Recovery:** Supabase email recovery flow must still require TOTP MFA before granting `/admin` access.

---

## 2. Database & Injection Protections

- [ ] **Row-Level Security (RLS) & Internal Column Protection:** Enabled on all 22 tables; `is_verified_owner()` uses `SET search_path = public, pg_temp` with `EXECUTE` revoked from `PUBLIC`; public reads restricted strictly to `status = 'published' AND is_archived = false`; admin tables (`profiles`, `import_jobs`, `audit_logs`) have zero `anon` access; internal columns (`metal_rates.updated_by`, `metal_rates.notes`, `media_library.source_reference`, `media_library.usage_permission`, `products.source_reference`, `products.import_job_id`) protected via column-level grants or `security_invoker = true` public views.
- [ ] **SQL Injection Prevention:** Parameterized Supabase JS / PostgREST queries or typed RPCs only; never string-concatenate SQL or `.ilike` raw unescaped user wildcards without escaping `%` / `_`.
- [ ] **Input Validation:** Zod schemas validate every query parameter, Route Handler payload, Server Action input, and CSV/Excel import row on the server.

---

## 3. XSS, CSRF, SSRF & Upload Security

- [ ] **XSS Prevention:** React auto-escaping everywhere; sanitize any imported or rich-text descriptions (plain text or strict allowlist sanitizer) before storage/rendering; never use `dangerouslySetInnerHTML` except validated JSON-LD serialized via safe escaping (`<` -> `\u003c`).
- [ ] **CSRF Protection:** Server Actions use Next.js built-in origin checks; state-changing `/api/admin/*` handlers verify `Origin`/`Host` headers and `SameSite` auth cookies.
- [ ] **SSRF Prevention (Authorized Data Importer):**
  - Strictly enforce domain allowlist of verified, permission-granted URLs only.
  - Only permit `https://` scheme; reject `http://`, `file://`, `ftp://`, `data:`.
  - Resolve DNS and block loopback (`127.0.0.0/8`, `::1`), private RFC1918 (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local/cloud metadata (`169.254.0.0/16`), and redirects to non-allowlisted hosts.
  - Never bypass authentication, paywalls, or anti-bot/CAPTCHA gates.
- [ ] **File Upload & Import Validation:** Signed Cloudinary uploads constrain `resource_type`, allowed formats, and max file size; CSV/Excel uploads verify MIME/magic bytes, file size cap (e.g. 5 MB), and formula-injection escaping (`=`, `+`, `-`, `@` on CSV exports).

---

## 4. Network Headers, CSP, Rate Limiting & Secrets

- [ ] **HTTPS & Security Headers (`next.config.ts`):**
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - **Content Security Policy (CSP):** Restrict `default-src 'self'`; allow `script-src` `'self'` (plus nonce/Next hashes) and `https://www.googletagmanager.com` (GA4); allow `img-src` `'self' data: blob: https://res.cloudinary.com https://www.google-analytics.com https://www.googletagmanager.com`; allow `media-src` `'self' https://res.cloudinary.com`; allow `connect-src` `'self'`, Supabase HTTPS/WSS URL, `https://api.cloudinary.com`, `https://res.cloudinary.com`, `https://www.google-analytics.com`, `https://*.google-analytics.com`, `https://*.analytics.google.com`, and Sentry ingest (`https://*.ingest.sentry.io` / `https://*.ingest.us.sentry.io`); allow `frame-src` `https://www.google.com` (for verified Google Maps embeds only).
- [ ] **Rate Limiting (`[PROPOSED]`):** Apply rate limits on `/api/search` (60 req/min/IP), `/api/admin/translate` (20 req/min), `/api/admin/media/sign` (30 req/min), `/api/admin/import` (5 req/min), and admin login attempts (Supabase Auth built-in + edge throttling).
- [ ] **Secret Isolation:**
  - `SUPABASE_SERVICE_ROLE_KEY`, `CLOUDINARY_API_SECRET`, `GEMINI_API_KEY`, `GOOGLE_PRIVATE_KEY`, `SENTRY_AUTH_TOKEN`, and `CRON_SECRET` MUST ONLY exist in server-side runtime/env and NEVER carry `NEXT_PUBLIC_` or be imported in Client Components.
  - Zero real secrets committed to GitHub (`.gitignore` excludes `.env*` except `.env.example`).

---

## 5. Logging, Dependencies & Verification Gate

- [ ] **Audit Logging:** All admin mutations (product create/update/publish/archive, metal rate change, settings change, import start, translation save) write to `audit_logs`.
- [ ] **Safe Error Handling:** Return generic safe errors to clients; send detailed errors to Sentry without PII or secrets.
- [ ] **Dependency Scanning:** Run `npm audit` / GitHub Dependabot in CI; resolve critical/high CVEs before release.
- [ ] **Pre-Production Security Test Gate:** Run authorized **OWASP ZAP** scan against staging + manual auth/MFA/RLS/SSRF/price-leakage verification; **0 unresolved critical or high findings** permitted.
