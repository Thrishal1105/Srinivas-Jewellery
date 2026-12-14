# Phase 2 Prompt — Public Frontend Development

**Phase Goal:** Build the complete responsive bilingual (`en`/`te`) public storefront using clearly labelled sample data, covering navigation, all 16 homepage sections, catalogue listings, search/filters/`Load More`, PDP, WhatsApp links, `localStorage` wishlist, and static pages.

## Required Pre-Reading
- `AGENTS.md`
- `docs/feature-specification.md`
- `docs/ui-ux-guidelines.md`
- `docs/project-requirements.md` (`REQ-DES-*`, `REQ-NAV-*`, `REQ-HMP-*`, `REQ-CAT-*`, `REQ-SRC-*`, `REQ-PDP-*`, `REQ-WA-*`, `REQ-WSH-*`, `REQ-I18N-*`)
- `docs/seo-strategy.md`

## Scope & Tasks
1. Install `motion` (and `@axe-core/playwright` / Playwright if verifying Phase 2 responsive & accessibility checks).
2. Create clearly identified `sampleData` fixtures in `src/features/catalogue/sample-data.ts` (labelled as development placeholders; **zero price fields**).
3. Implement global public layout (`src/app/[locale]/layout.tsx`):
   - Homepage Announcement Bar (22K Gold, 24K Gold, Silver rates in INR/gram + timestamp — **homepage only**).
   - Responsive Header with Logo, Nav links, keyboard-accessible **Mega Menu with category thumbnails**, Search bar, Wishlist badge, `EN | తెలుగు` switcher, and Mobile Drawer.
   - Luxury Footer + Floating WhatsApp Button.
4. Implement all **16 homepage sections** on `/[locale]` using predefined section components, Motion animations respecting `prefers-reduced-motion`, and poster-backed video preview components.
5. Implement `/[locale]/jewellery`, `/[locale]/jewellery/[material]`, `/[locale]/category/[slug]`, `/[locale]/collections`, `/[locale]/collections/[slug]`, and `/[locale]/search`:
   - Search (title, SKU, category, material, description).
   - All 7 filters (material, category, purity, weight range, occasion, collection, availability) synced to URL query params.
   - 3 proposed sorts (newest, featured, name) — **zero price sorting/filtering**.
   - `Load More` pagination with loading skeletons, empty state, and error state.
6. Implement `/[locale]/product/[slug]`:
   - 1–5 image gallery + zoom, optional video, non-empty dynamic specs, Availability badge (including `Out of Stock` with active WhatsApp CTA), `"Price on Enquiry"`, properly encoded WhatsApp enquiry link (Title + SKU + URL), Wishlist button, Share button, and Related Products.
7. Implement client-side `localStorage` Wishlist hook & `/[locale]/wishlist` (querying `GET /api/products?ids=...` in `<= 50`-UUID batches and handling unavailable/archived IDs gracefully).
8. Implement `/[locale]/about`, `/[locale]/services`, `/[locale]/contact` (with sample Wanaparthy map/hours placeholder), `/[locale]/privacy-policy`, and `/[locale]/terms`.
9. Populate `en.json` and `te.json` completely and verify `en`/`te` switching + missing-Telugu fallback behavior (including `hreflang` symmetry).
10. If sample/Cloudinary remote image URLs are configured in `next.config.ts`, restrict `images.remotePatterns` strictly to `res.cloudinary.com` and the active cloud path (`/<cloud_name>/**`).

## Prohibitions
- Never display or fabricate prices, customer login/signup, carts, checkout, or public review submission forms.
- Do not copy proprietary assets from reference websites.

## Verification & Exit Gate
- Run ESLint, `tsc --noEmit`, Vitest, and `npm run build`.
- Verify `/en` and `/te` pages in Playwright across `375px` (mobile), `768px` (tablet), and `1440px` (desktop), plus `axe-core` critical/serious = 0.
- Update `docs/task.md` and stop for human approval before Phase 3.
