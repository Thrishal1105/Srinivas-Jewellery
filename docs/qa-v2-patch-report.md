# QA Report — Studio v2 Patch

Date: 2026-12-31
Environment: Windows (PowerShell 5.1), Node.js v24.16.0, Next.js 16.5.3 (Pages Router, webpack), Playwright Chromium (`chromium-1260`)
Mode: **Isolated local fixtures** (`LOCAL_FIXTURES=1`, `http://127.0.0.1:3001`) and mocked transport tests. No live Supabase writes, migrations, seeds, or live Cloudinary uploads were performed.

---

## 1. Summary of Completed Changes

Only the three requested updates were implemented:

1. **Homepage hero carousel autoplay**
   - Rotates the existing three banners every **5.5 seconds** (`5500` ms) with a smooth CSS opacity crossfade (`0.75s ease`) across all three pre-stacked hero images (eliminating dark flashes on slide transition).
   - Preserves existing images, headlines, CTAs, manual Prev/Next arrows, indicator pips, and touch swipe controls.
   - Resets the timer cleanly on every manual slide change (preventing immediate auto-overwrite).
   - Pauses on mouse hover (`pointerType === "mouse"`), keyboard focus inside the hero, hidden browser tab (`visibilitychange`), and `prefers-reduced-motion: reduce` (reacting live via `matchMedia` change listener).
   - Cleans up `setInterval` on unmount, pause, reduced motion, and slide change (verified `maxActive === 1`, zero duplicate timers).
   - Sets `aria-live="off"` during autoplay and `aria-live="polite"` when paused for better screen-reader behavior.
   - Navbar Catalogue arrow click behavior was left unchanged (no hover open).

2. **Catalogue sort dropdown removal**
   - Removed only the `Featured first` sorting `<select>` dropdown, its options (`Featured first`, `Name ↑`, `Name ↓`), `sort` state, and sorting logic.
   - Preserved default ordering, search, `All materials`, `All categories`, `All types`, `Clear filters`, product count, empty state, and product cards.
   - Updated `.filters` grid in `style.css` so there is zero empty gap at any viewport:
     - Desktop (`> 1000px`): `1.6fr repeat(3, 1fr)` (search + 3 selects on 1 row).
     - Tablet (`<= 1000px`): `repeat(3, 1fr)` (search full width on row 1; 3 equal selects on row 2).
     - Mobile (`<= 680px`): 2-column grid with `.filters select:last-child { grid-column: 1 / -1; }` (search full width; 2 selects row 2; `All types` full width row 3).

3. **Admin Media Library & product photo client-side optimization**
   - **Verified existing server limits from source (`pages/api/manage.ts`):**
     - Next.js API route `bodyParser.sizeLimit`: `"4mb"` (`4,194,304` bytes)
     - Cumulative decoded binary bytes per save: `2,900,000` bytes (`2.90 MB` decimal)
     - `sharp` `limitInputPixels`: `25,000,000` px (25 MP), `failOn: "warning"`
     - Accepted formats: JPEG, PNG, still WebP (`pages <= 1`)
     - Minimum image side: `200` px
     - Photos per product: `1` to `6`
     - Server output variants: `480` px and `1600` px WebP (`fit: "inside"`, `withoutEnlargement: true`, auto-rotated, `quality: 93`)
   - Added pure browser/shared helper module `image-prep.ts` targeting `SAFE_TOTAL_BYTES = 2,800,000` bytes (100 KB margin below `2,900,000` decoded bytes; worst-case base64 ≈ `3.73 MB`, leaving ~460 KB headroom under `4mb` for JSON).
   - Automatically resizes/compresses supported originals exceeding the budget (or > 25 MP) in the browser before upload, starting at max side `1600` px and WebP quality `0.92`, stepping down quality (`0.92` → `0.54`) and dimensions (`1600` → `480`, never below `200` px min side) only as needed. Falls back to JPEG (white matte for transparency) if canvas does not emit WebP.
   - Preserves aspect ratio and EXIF orientation (`createImageBitmap(..., { imageOrientation: "from-image" })` with `HTMLImageElement` fallback).
   - **Avoids unnecessary re-encoding:** images already suitable (`<=` budget, `<=` 25 MP, `>=` 200 px min side) keep their original bytes untouched. Originals on disk are never modified.
   - Applied consistently across **Media Library** (upload & replace) and **Product Editor** (add single/multiple photos up to remaining `6 - count` slots & replace slot).
   - Batch rebalancing (`rebalancePhotosForBudget`) shrinks only the largest new photos first when cumulative new bytes exceed `2.80 MB`, keeping smaller photos untouched.
   - Strips client-only preview metadata (`bytes`, `width`, `height`, `originalBytes`, `originalWidth`, `originalHeight`, `optimized`) before sending payloads to `/api/manage`.
   - Shows live optimization progress (`"Optimizing photo…"` / `"Optimizing photo X of Y…"`), a **Cancel** button via `AbortController`, compact before/after dimensions & sizes, and clear errors for unsupported formats, animated WebP, `< 200` px images, corrupt/undecodable images, cancellation, and upload failures (`413`, `400`, `401`, `409`, `422`, network loss).
   - `pages/api/manage.ts`, `cloud-media.ts`, `server.ts`, `database/*`, authentication, reference-availability locking, bilingual fields, manual rates, WhatsApp flow, and `noindex` config were **not modified**.

---

## 2. Modified & Added Files

| File | Status | Reason |
| --- | --- | --- |
| `components/Storefront.tsx` | Modified | Hero 5.5s autoplay with hover/focus/hidden/reduced-motion pause, timer cleanup, pre-stacked crossfade images, `aria-live` toggle; removed Catalogue `sort` state, logic, and `<select>`. |
| `style.css` | Modified | Crossfade transition for `.heroPic` / `.heroPic.active`; updated `.filters` grid for desktop, tablet, and mobile with zero empty gap. |
| `image-prep.ts` | Added | Client-side image validation, animated WebP detection, resize/compress ladder, batch rebalancing, size formatting, and abortable decoding aligned with `pages/api/manage.ts`. |
| `Admin.tsx` | Modified | Wired `handleFiles` / `image-prep.ts` into Media Library and Product Editor (single & multi-add), added progress/Cancel toast, before/after size readouts, and stripped client metadata from API payloads. |
| `tests/keyboard.mjs` | Modified | Replaced removed `Sort` assertion with assertions confirming `Sort` / `Featured first` are absent; retained all other keyboard, filter, and modal checks. |
| `tests/image-prep.mjs` | Added | Node unit tests covering server limit margins, base64 decoded byte estimation, formatting, aspect-ratio clamping, skip-reencode logic, and animated WebP detection. |
| `docs/qa-v2-patch-report.md` | Added | This QA report. |

---

## 3. Before / After Image Optimization Measurements

Measured in Playwright Chromium against the live local Next.js server (`http://127.0.0.1:3001`) using the real `image-prep.ts` browser canvas pipeline and server-side upload acceptance:

| Test Case | Original Size | Original Dims | Final Upload Size | Final Dims / Format | Reduction | Server Status |
| --- | --- | --- | --- | --- | --- | --- |
| Realistic jewellery PNG (from `public/ref/14-1600.webp`, enlarged) | 9,341,964 B (9.34 MB) | 3000 × 1688 | 269,834 B (270 KB) | 1600 × 900 (`image/webp`) | **-97.1%** | Accepted (`200`) |
| Extreme noisy landscape PNG (stress test) | 24,378,757 B (24.38 MB) | 3200 × 2400 | 950,928 B (951 KB) | 1600 × 1200 (`image/webp`) | **-96.1%** | Accepted (`200`) |
| Small valid JPEG (must skip re-encode) | 2,068 B (2 KB) | 640 × 480 | **2,068 B (2 KB)** | 640 × 480 (`image/jpeg`) | **0% (untouched)** | Accepted (`200`) |
| Extreme noisy portrait JPEG (stress test) | 7,479,644 B (7.48 MB) | 2400 × 3200 | 935,762 B (936 KB) | 1200 × 1600 (`image/webp`) | **-87.5%** | Accepted (`200`) |
| Product Editor batch (2 large noisy + 1 small) | 15,244,177 B (15.24 MB) | 2600×1950, 1800×1800, 640×480 | **2,376,402 B (2.38 MB)** | `1,002,270 B` WebP + `1,372,064 B` WebP + `2,068 B` JPEG | **-84.4%** | Accepted (`200`, `Available` with real uploads) |

*Visual sharpness check:* The compressed jewellery output (`1600 × 900` WebP, 270 KB) preserved filigree beading, lotus petals, ruby settings, and fabric texture with no visible artifacts.

### Invalid Inputs & Failure Handling (All Verified)
- `vector.svg` → `"Unsupported file type. Choose a JPEG, PNG or WebP photo."` (rejected before upload)
- `tiny.png` (150 × 150) → `"Image is too small (150 × 150 px). Minimum side is 200 px."` (rejected before upload)
- `corrupt.jpg` (invalid bytes) → `"Could not decode this photo."` (rejected before upload)
- `animated.webp` (VP8X animation flag) → `"Animated WebP images are not supported. Choose a still JPEG, PNG or WebP photo."` (rejected before upload)
- Mocked `413 Payload Too Large` on `/api/manage` → `"Reduce image sizes and retry."` (no unhandled exception)

---

## 4. Commands Executed & Results

No `lint` or `typecheck` scripts exist in `package.json`; TypeScript was checked directly via `npx.cmd tsc --noEmit`.

| Command | Result | Details |
| --- | --- | --- |
| `npx.cmd tsc --noEmit` | **PASS** | Exit 0, zero type errors (re-run after final crossfade edit) |
| `npm.cmd run test:cloud` | **PASS** | 2/2 passed (mocked HTTPS Cloudinary transport; no real credentials used) |
| `npm.cmd run test:model` | **PASS** | 3/3 passed (related ranking, seed compatibility, HTTPS map link validation) |
| `node --test tests/image-prep.mjs` | **PASS** | 6/6 passed (limit constants, base64 sizing, formatting, aspect ratio, skip-reencode, animated WebP) |
| `npm.cmd run build` | **PASS** | Next.js 16.5.3 webpack production build succeeded (re-run after final crossfade edit) |
| `node tests/keyboard.mjs` | **PASS** | Tab focus, search focus/Escape, carousel, zoom focus return, phone validation, type filter, sort removal, empty state |
| `node tests/test.mjs` | **PASS** | Layouts (390/768/1024/1440, EN/TE), 42 design routes, search/SEO/WhatsApp, photo boundaries & rollback, owner CRUD, rates, settings, shared replace/delete, logout |
| Custom Playwright QA script (`qa-patch.mjs`) | **PASS** | Exit 0 — hero autoplay/pause/resume/reduced-motion/no-duplicate-timers, catalogue sort removal & filter bounds, 52 viewport checks, 76 internal links, image optimization & invalid inputs, mocked 413, navbar arrow click check |

*Note:* Both `test:cloud`, `test:model`, and `image-prep.mjs` emit Node's pre-existing `MODULE_TYPELESS_PACKAGE_JSON` warning (no `"type": "module"` in `package.json`); all assertions passed.

---

## 5. Browser Testing Matrix & Visual Verification

| Area | Viewports | Languages | Overflow | Broken Images | Console / Network |
| --- | --- | --- | --- | --- | --- |
| Home (`/`) | 390, 768, 1024, 1440 | EN, TE | 0 | 0 | Clean |
| Catalogue (`/catalogue`) | 390, 768, 1024, 1440 | EN, TE | 0 | 0 | Clean |
| Product Details (`/design/temple-jhumkas`) | 390, 768, 1024, 1440 | EN, TE | 0 | 0 | Clean |
| About (`/about`) | 390, 768, 1024, 1440 | EN, TE | 0 | 0 | Clean |
| Services (`/services`) | 390, 768, 1024, 1440 | EN, TE | 0 | 0 | Clean |
| Contact (`/contact`) | 390, 768, 1024, 1440 | EN, TE | 0 | 0 | Clean |
| Admin Media Library (`/admin?section=2`) | 390, 768, 1024, 1440 | EN | 0 | 0 | Clean (only expected 413 console log during mocked failure test) |

- **Total matrix checks:** 52 views (`48` public EN/TE + `4` Admin Media Library), **0 overflow**, **0 broken images**.
- **Internal links checked:** `76` unique `/...` links crawled at `1440px`, **0 broken links** (all `200 OK`).
- **Hero telemetry verified:** `activeStart: 1`, `activeHovered: 0`, `activeAfterResume: 1`, `maxActive: 1` (zero duplicate timers), `hoverPaused: true`, `focusPaused: true`, `manualNavPassed: true`, `reducedMotionPaused: true`, automatic advance Slide 1 → Slide 2 → Slide 3 → Slide 1.
- **Navbar arrow regression:** `dropOnHover: 0`, `dropOnClick: 1` (click-only behavior preserved).
- **Catalogue `.filters` bounding-box measurements (no empty gap):**
  - `1440px`: 1 row — search (`399px`) + 3 selects (`249px` each), aligned `y: 244`.
  - `1024px`: 1 row — search (`307px`) + 3 selects (`192px` each), aligned `y: 244`.
  - `768px`: 2 rows — search (`707px`) row 1; 3 selects (`229px` each) row 2.
  - `390px`: 3 rows — search (`359px`) row 1; 2 selects (`173px` each) row 2; `All types` (`359px`) row 3.
- **Screenshots visually inspected** (saved outside repo under conversation scratch `qa/` folder):
  - `hero-slide1-1440.png` and `hero-slide2-1440.png` (confirmed crossfade eliminated image flash)
  - `catalogue-1440.png`, `catalogue-768.png`, `catalogue-390.png` (confirmed clean spacing & zero gap)
  - `admin-media-jewellery-dialog.png` and `jewellery-after.webp` (confirmed sharp output & before/after readout)
  - `admin-product-multi-photos.png` (confirmed batch sizes, untouched small photo, and Telugu/English product editor)

---

## 6. Existing Features Regression Results

Verified via `tests/test.mjs`, `tests/keyboard.mjs`, and `qa-patch.mjs` against disposable local fixtures:
- **PASS:** Unauthenticated `401` protection on `/api/manage` actions, invalid origin `403`, failed login `401`, optimistic-lock `409`, owner login/logout.
- **PASS:** Product creation/editing in EN & TE, gallery photo ordering, library reuse, product replacement, shared library replacement updating all linked products, in-use delete block (`422`), product deletion keeping library photos, explicit unused media deletion cleaning up both `-480.webp` and `-1600.webp`.
- **PASS:** Reference safety — `/ref/*` images remain blocked from switching to `Available` (`400`), while products with newly uploaded photos accept `Available` (`200`).
- **PASS:** Daily Rates update + IST visibility on `/te`; Store Settings propagation to footer/contact across routes; HTTPS-only Google Maps link validation.
- **PASS:** Related product ranking & deduplication; WhatsApp draft URL & Telugu message preservation (intercepted, not sent); click-to-load Google Maps iframe (mocked).
- **PASS:** `noindex` meta tag, `robots.txt` (`Disallow: /`), `sitemap.xml`, canonical links, `hreflang` alternates, zero analytics/tracking scripts.

*Cleanliness:* Temporary `.shop`, `.media`, and `.tmp` created during local fixture runs were removed after testing.

---

## 7. Remaining Unrelated Issues & Safe Manual Checklist

### Unrelated Pre-Existing Issues (Not Changed — Out of Scope)
1. **CSS typo:** `style.css` line 1421 uses `.footer a` instead of `footer a`.
2. **Loose `robots.txt` / `sitemap.xml` subpath check** in `pages/[[...path]].tsx` (does not check `!path`).
3. **Hero Slide 2 indicator contrast:** On the bright silver anklet photo, the thin indicator pips/buttons in the bottom-right corner blend slightly against the silver highlight (existing style).
4. **Toast overlap on Product Editor:** When `"Optimized X of Y photos for upload."` is displayed, the fixed bottom-right toast temporarily sits over the sticky `.savebar` until dismissed with `×` (existing `.toast` positioning).
5. **Pre-existing packaging/config notes:** Unused `tailwind.config.js` (missing `@tailwind` directives); dev/test deps in `dependencies`; bottom-of-file `Sparkles` import in `Admin.tsx`; missing `.env.example`; `MODULE_TYPELESS_PACKAGE_JSON` warnings; redundant `d.garbage.push` on `save`/`delete` in `pages/api/manage.ts`; client `upload` key check runs after `encode()` in `pages/api/manage.ts`.

### Live Provider Verification Checklist (Not Executed Automatically)
Because automated tests used **local fixtures** and **mocked Cloudinary transport**, run these safe manual checks only against your configured staging/production environment when ready:
1. **Supabase Auth & RLS:** Confirm HTTPS login at `/admin`, session expiry/logout, and password-recovery email delivery (`{{ .SiteURL }}/admin#{{ .TokenHash }}`).
2. **Cloudinary Upload & Invalidation:** Upload one non-private photo `> 2.9 MB` from a phone/laptop in Media Library; confirm the browser shrinks it below `2.9 MB`, both `-480` and `-1600` WebP assets appear in Cloudinary, replacing it updates linked products and invalidates CDN cache, and deleting it (when unreferenced) removes both variants.
3. **Mobile Real-Device Check:** Verify camera/gallery selection on an actual Android/iOS device (including EXIF portrait orientation rotation and `HEIC` rejection message if iPhone shares non-JPEG/WebP).
4. **External Links:** Confirm exact Google Maps pin, verified store hours, phone number, and WhatsApp destination before enabling `INDEX_SITE=yes`.
5. **Cancel Button Check:** Optionally test cancelling optimization on a very large photo on a slower mobile CPU.

---

## 8. Exact Local Restart Commands

### Disposable local preview (safe offline mode — does NOT touch Supabase or Cloudinary)
Open PowerShell in `c:\Users\PC\Downloads\Srinivas-Jewellery-Studio-v2`:

```powershell
.\local.ps1
npm.cmd run build
npm.cmd start
```

Open `http://127.0.0.1:3000` (storefront) and `http://127.0.0.1:3000/admin` (`owner@example.test` with the random password printed by `local.ps1`). Delete `.shop` and `.media` afterward to reset local fixture state.

### Connected mode (uses your existing `.env` — real Supabase & Cloudinary)
Open a **fresh** PowerShell window (so no `LOCAL_*` fixture variables are set):

```powershell
npm.cmd run build
npm.cmd start
```
