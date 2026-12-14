# Media Management & Promotional Video Specification

**Requirement Coverage:** `REQ-MED-001`..`003`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 22–23

---

## 1. Media Storage Architecture

- **Primary Media Store & CDN:** **Cloudinary** stores all product images, category/collection banners, logo, store photos, and promotional/product videos.
- **Metadata Store:** **Supabase PostgreSQL (`media_library` & `product_media`)** stores Cloudinary `public_id`, `secure_url`, `resource_type`, `file_format`, dimensions, `file_size_bytes`, bilingual `alt_text`, `source_reference`, `usage_permission`, and `is_ai_generated`.
- **Binary Prohibition:** Never store image or video binary blobs inside PostgreSQL.

---

## 2. Signed Upload & Safe Deletion Workflow

```mermaid
sequenceDiagram
    participant Owner as Admin Browser
    participant API as POST /api/admin/media/sign
    participant CLD as Cloudinary API
    participant Action as Server Action (registerMedia)
    participant DB as Supabase PostgreSQL

    Owner->>API: Request upload signature (type, size, mime, folder)
    API->>API: Verify Owner + TOTP MFA + file constraints
    API-->>Owner: { signature, timestamp, cloudName, apiKey, folder }
    Owner->>CLD: Direct HTTPS POST (file + signature)
    CLD-->>Owner: { public_id, secure_url, format, width, height, bytes }
    Owner->>Action: registerMedia(metadata + permission)
    Action->>DB: INSERT INTO media_library
```

- **Upload Validation Limits (`[PROPOSED]`):**
  - Images: `jpg`, `jpeg`, `png`, `webp`, `avif`; max upload size `10 MB` before Cloudinary optimization.
  - Videos: `mp4`, `webm`, `mov`; max upload size `50 MB`.
- **Product Media Caps (`REQ-MED-001`):** Minimum `1` image required before publishing; maximum **`5` images** and **`1` optional video** per product (enforced in UI, Zod schema, and PostgreSQL trigger/unique index).
- **Safe Deletion:** Before calling Cloudinary `destroy(public_id)`, server checks `product_media`, `categories`, `collections`, `homepage_sections`, `navigation_items`, and `site_settings`. Referenced assets cannot be deleted until detached.

---

## 3. Delivery Optimization & Size Targets (`REQ-MED-002`)

> **[PROPOSED TECHNICAL DECISION]:** Use Cloudinary dynamic URL transformations (`f_auto,q_auto`) combined with Next.js `<Image>` responsive `srcset` and `loading="lazy"` (except above-the-fold LCP hero media). In `next.config.ts`, configure `images.remotePatterns` strictly restricted to `{ protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/<cloud_name>/**' }` using `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (never wildcard hostnames).

| Media Context | Cloudinary Transform Preset (Example) | Target Delivered Size |
|---|---|---|
| Product Thumbnail (Grid/Mega Menu) | `c_fill,w_480,h_600,f_auto,q_auto:good` | `30–100 KB` |
| Product Display Image (PDP Main) | `c_limit,w_1000,f_auto,q_auto:best` | `100–300 KB` |
| High-Resolution Zoom Image | `c_limit,w_1800,f_auto,q_auto:best` | `300–800 KB` |
| Homepage Banner | `c_fill,w_1600,f_auto,q_auto:good` | `150–500 KB` |
| Hero / Promotional Video | `f_mp4` / `f_webm`, `vc_auto`, `q_auto:good`, `w_1280` | `2–5 MB` per delivered version |

*Note:* These are optimization targets to preserve jewellery sparkle, filigree, and gemstone clarity rather than hard upload rejections.

---

## 4. Google Flow / Veo & Remotion Video Pipeline (`REQ-MED-003`)

- **Purpose:** Pre-rendered promotional videos for Homepage Hero, Promotional Section, Collection showcases (Gold, Platinum chains, Bridal), and optional Product showcases.
- **Offline Pre-Rendering Only:** Videos are generated with Google Flow/Veo and composed/branded (logo animations, English/Telugu brand typography, transitions) in `remotion/` **prior to upload**. Videos MUST NEVER be rendered on the fly per visitor request.
- **Playback & Accessibility Standards:**
  - Always pair every video with a compressed **poster image** for instant LCP.
  - Background/hero loops play `muted`, `playsInline`, and `loop`, with a visible pause/play control and static poster fallback when `prefers-reduced-motion: reduce` is enabled.
  - Lazy-load non-hero videos (`preload="none"` or IntersectionObserver).
- **Truthfulness Guardrail:** AI-generated promotional footage (`is_ai_generated = true`) MUST ONLY be used as brand/editorial showcase media and MUST NEVER be attached or presented as genuine in-stock shop product photography.
