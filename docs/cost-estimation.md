# Infrastructure & Cost Estimation — Srinivasa Jewellery & Works

**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 35, 44

> **[IMPORTANT]:** Figures in Section 2 below are **initial planning placeholders** carried over from `source-requirements.md` Section 35—they are **not** verified vendor quotations or an approved commercial budget. All vendor pricing, commercial terms of service, and currency exchange rates MUST be verified directly with providers prior to Phase 7 deployment.

---

## 1. Development & Testing Environment (`[CONFIRMED TARGET]`)

| Service | Tier | Target Monthly Cost | Notes & Exclusions |
|---|---|---|---|
| Vercel (Dev / Preview) | Free / Hobby (non-commercial dev only) | `INR 0` | Strictly for development & preview testing |
| Supabase (Dev) | Free Tier | `INR 0` | 500 MB DB, 50K MAU, pauses after inactivity |
| Cloudinary (Dev) | Free Tier | `INR 0` | Within free credit/storage/bandwidth quota |
| Gemini API | Free Tier Quota | `INR 0` | Subject to rate/token quotas for Telugu drafts |
| GitHub & GitHub Actions | Free | `INR 0` | Public/private repo CI within free minutes |
| Google Analytics 4 & Search Console | Free | `INR 0` | Standard web analytics & SEO indexing |
| Sentry | Developer Free | `INR 0` | Error monitoring within free event quota |
| Testing Tools (Vitest, Playwright, k6, ZAP, axe-core) | Open Source | `INR 0` | Self-hosted / CI execution |

**Development Infrastructure Target:** `INR 0/month` (excluding AI video generation credits e.g. Google Flow/Veo, developer IDE/tool subscriptions, custom domain purchase, and any quota overages).

---

## 2. Production Environment — Planning Placeholders (`[UNRESOLVED / UNVERIFIED]`)

| Cost Item | Illustrative Placeholder (`source-requirements.md` Sec 35) | Commercial Eligibility & Upgrade Notes |
|---|---|---|
| Commercial Next.js Hosting (e.g., Vercel Pro) | `~INR 1,800 / month` | **Mandatory commercial upgrade:** Vercel Hobby prohibits commercial client websites. Verify exact USD->INR Pro seat billing. |
| Production Database (Supabase) | `INR 0 / month` (if eligible free plan suffices) or paid Pro tier | Free tier pauses if idle, lacks point-in-time recovery / daily automated backups, and has lower connection limits. Upgrade likely needed if load tests (500–1,000 VUs) or backup SLA require it. |
| Media Storage & CDN (Cloudinary) | `INR 0 / month` (if free quota suffices) | Upgrade if 100–500 products + Remotion/Veo videos exceed free credit/bandwidth limits. |
| Additional Services (Off-site Encrypted Backups, Uptime, Extras) | `~INR 300 / month` | S3/R2/Backblaze B2 encrypted backup storage + uptime monitoring. |
| Custom Domain Registration (`.in` / `.com`) | `~INR 1,000 / year` | Annual registrar renewal. |
| AI Video Generation (Google Flow/Veo) & Translation Overages | Variable / One-time | Usage-based outside free credits. |

---

## 3. Budget Approval Gate (Before Phase 7)

Before production launch, AutomateZero and the business owner must verify and sign off:
1. Commercial hosting plan receipt/subscription.
2. Expected monthly bandwidth for product images and promotional videos.
3. Database plan supporting scheduled daily backups and measured Phase 6 concurrency.
4. Domain ownership and annual renewal billing under the business owner's account.
