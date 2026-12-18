# Backup & Disaster Recovery Plan — Srinivas Jewellery & Works

**Requirement Coverage:** `REQ-BKP-001`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Section 34

---

## 1. Recovery Objectives (`[PROPOSED]`)

- **Recovery Point Objective (RPO):** `<= 24 hours`
- **Recovery Time Objective (RTO):** `<= 4 hours`

*Note:* Actual RPO/RTO guarantees depend on the selected production Supabase/backup plan and successful monthly restoration testing. Scheduled off-platform backups may require paid add-ons or automated GitHub Actions / cloud storage workflows.

---

## 2. Backup Schedule & Retention Matrix

| Backup Target | Frequency | Scope & Storage Location | Retention |
|---|---|---|---|
| **PostgreSQL Database** | Daily | Logical SQL dump (`pg_dump`, encrypted AES-256 / GPG) stored in off-primary encrypted cloud bucket / private backup vault | `30 days` |
| **Media Manifest** | Daily | Export of `media_library` & `product_media` JSON/CSV mapping SKUs to Cloudinary `public_id` & URLs | `30 days` |
| **Original Media Archive** | Weekly & after major imports | Master archive of original high-res photos & rendered Remotion/Veo videos stored outside primary Cloudinary account (e.g., encrypted object storage / owner drive) | `30+ days` (master kept permanently) |
| **Configuration & Env Metadata** | After significant changes | Sanitized env key inventory, Supabase Auth/CORS/CSP settings, DNS & Vercel config snapshot (secrets stored in password manager/vault, never Git) | `30 days` |
| **Source Code & Migrations** | Every GitHub push | Full repo, `supabase/migrations/`, `docs/`, `prompts/` | Permanent Git history |

---

## 3. Disaster Recovery & Restoration Runbooks

### Scenario A: Database Corruption or Accidental Data Loss
1. Put public site into maintenance/read-only notice if writes are impacted (or pause Admin edits).
2. Retrieve latest verified encrypted daily `pg_dump` artifact from off-primary backup storage.
3. Decrypt locally or in secure CI runner and verify checksum.
4. Provision/reset target PostgreSQL instance, apply schema or restore full dump via `psql` / `pg_restore`.
5. Verify row counts (`products`, `product_translations`, `metal_rates`, `site_settings`), RLS policies, and `is_verified_owner()` function.
6. Trigger Next.js full cache revalidation / redeploy and verify public & admin smoke checks.

### Scenario B: Cloudinary Asset Loss or Account Issue
1. Restore original high-resolution media files from off-Cloudinary archive using `media-manifest.json` (`sku` -> `cloudinary_public_id` mapping).
2. Re-upload assets preserving `public_id` or update `media_library.secure_url` in a single audited SQL transaction.
3. Revalidate catalogue cache tags.

### Scenario C: Bad Application Deployment
1. Execute immediate **Vercel Instant Rollback** to the last known-good production deployment.
2. If a database migration was forward-incompatible, run tested down-migration or restore pre-deploy snapshot.

---

## 4. Monthly Verification Cadence

- **Monthly Restoration Drill:** Restore latest daily DB backup into an isolated staging DB, verify integrity, record elapsed RTO time, and log results in Admin Module 20 (`Backup Status & Recovery Documentation`).
- **Monthly Security & Access Review:** Verify backup encryption keys, service credentials rotation status, and owner TOTP MFA recovery codes.

---

## 5. Architecture Decisions & Scope Boundaries

- **`CRON_SECRET` Decision (`Unused`):** Under the approved architecture, scheduled nightly backups run via `.github/workflows/backup-nightly.yml` invoking `scripts/backup/export-backup.mjs` directly against PostgreSQL with `DATABASE_URL` and `BACKUP_ENCRYPTION_KEY`. No HTTP `/api/cron/*` endpoint is exposed, so `CRON_SECRET` is intentionally unset and unused.
- **Public-Schema vs. Full Disaster Recovery Scope:**
  - `scripts/backup/export-backup.mjs` produces encrypted `pg_dump` archives (`public` schema: products, translations, specifications, categories, collections, materials, CMS settings, reviews, audit logs) plus `media-manifest.json` (JSON metadata pointers to `cloudinary_public_id` and `secure_url`, **not** binary image/video files).
  - Isolated `pg_restore` verifies `public`-schema RPO/RTO cleanly, **but full production disaster recovery additionally requires:**
    1. **Supabase Auth Recovery:** Preserving or re-provisioning the single-owner `auth.users` identity (`email` + `profiles.id` alignment) and re-enrolling TOTP `aal2` MFA recovery factors via Supabase project snapshots.
    2. **Off-Cloudinary Media Binary Backups:** Archiving original full-resolution photos/videos separately outside Cloudinary (`assets/brand-originals/` + owner storage) before production launch, since `media-manifest.json` contains pointers only.
