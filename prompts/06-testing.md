# Phase 6 Prompt — Testing, Security, Accessibility, SEO & Scalability

**Phase Goal:** Execute comprehensive functional, admin, security, accessibility, SEO, performance, `k6` scalability (100 / 500 / 1,000 VUs), and backup restoration testing in an authorized staging environment, resolving all blocking issues and obtaining owner UAT approval.

## Required Pre-Reading
- `AGENTS.md`
- `docs/owner-decisions.md`
- `docs/testing-plan.md`
- `docs/security-checklist.md`
- `docs/seo-strategy.md`
- `docs/scalability-plan.md`
- `docs/backup-recovery.md`

## Scope & Tasks
1. **Unit & Integration (`Vitest`):** Expand coverage across validation schemas, WhatsApp encoder, wishlist reconciliation, filter query builder, RLS/auth guards, SSRF validator, and import parser.
2. **E2E & Cross-Device (`Playwright`):** Execute full public (`en` & `te`) and admin flows across mobile (`375px`), tablet (`768px`), and desktop (`1440px`), verifying zero horizontal overflow, `Load More`, zoom, wishlist persistence, and WhatsApp URL accuracy.
3. **Accessibility (`axe-core`):** Run automated `axe-core` scans + manual keyboard-only & screen-reader landmark checks targeting WCAG 2.2 AA (0 critical/serious issues).
4. **Security Audit (`OWASP ZAP` + Manual Tests):**
   - Run authorized OWASP ZAP scan against staging URL.
   - Verify SQLi, XSS, CSRF, SSRF, `aal2` MFA bypass resistance, RLS + internal-column protection, unauthorized `?preview=1` 404 handling, zero secret exposure in client JS bundles, and zero price leakage in UI/API/JSON-LD.
5. **SEO Audit:** Verify `sitemap.xml`, `robots.txt`, `hreflang` symmetry (untranslated `/te` omitted from `hreflang` and `sitemap.xml` with `noindex`), canonicals, HTTP `404` for drafts/archived/unknown slugs, `301`/`308` slug redirects, and JSON-LD (`JewelryStore`, `Organization`, `Product`, `BreadcrumbList`).
6. **Performance Optimization:** Run Lighthouse & PageSpeed Insights on staging; tune image transforms, fonts, caching, and bundle splitting to meet LCP `<= 2.5s`, INP `<= 200ms`, CLS `<= 0.1`, and Lab Score `>= 90`.
7. **Scalability Testing (`k6` in `tests/load/`):**
   - Execute authorized `k6` tests at **100**, **500**, and **1,000 concurrent VUs** against staging.
   - Record latency (p50/p95/p99), RPS, error rate, DB connections/CPU, and cache hit rate. Document any tier upgrades required before launch.
8. **Backup Restoration Drill & UAT:** Restore a daily backup into staging DB, measure RTO/RPO, and complete Business Owner UAT sign-off.

## Verification & Exit Gate
- Produce a signed Phase 6 QA & Load Test Report with actual command outputs, metrics, and zero unresolved critical/high security issues.
- Update `docs/task.md` and stop for human approval before Phase 7.
