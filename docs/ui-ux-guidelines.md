# UI/UX Design & Accessibility Guidelines — Srinivasa Jewellery & Works

**Requirement Coverage:** `REQ-DES-001`..`006`, `REQ-NAV-003`..`004`  
**Source:** [docs/source-requirements.md](./source-requirements.md) Sections 7–8, 10, 14–15, 23

---

## 1. Visual Design Direction (`REQ-DES-001`)

The public storefront combines **dark editorial luxury** for brand storytelling and hero showcases with a **warm light ivory catalogue** for effortless browsing and jewellery inspection.

- **Design Inspirations:** Lalithaa Jewellery (clear category navigation, traditional South Indian gold showcase), CBJ Gold (high-trust regional heritage), and contemporary platinum jewellery houses (minimal whitespace, crisp macro product photography).
- **Originality Rule (`REQ-BUS-007`):** Study layout rhythm, hierarchy, and responsiveness only. Never copy proprietary layouts verbatim, brand assets, or copyrighted copy/photography.
- **Admin UI Separation:** The `/admin` panel uses a clean, high-clarity light utility theme (`shadcn/ui` default neutral/slate tokens) optimized for data entry and English-only workflows.

---

## 2. Proposed Design Tokens (`REQ-DES-002`, `REQ-DES-003`)

> **[PROPOSED TECHNICAL DECISION]:** Final colours and typography must be verified once the owner provides official brand assets (Section 44).

### 2.1 Colour Palette

| Token | Role | Hex | Contrast Pairing Notes |
|---|---|---|---|
| `--color-obsidian` | Dark hero, announcement bar, luxury footer | `#141210` | Pair with `#FAF7F0` or `#FFFFFF` text (>= 14:1 contrast) |
| `--color-gold` | Primary accents, active borders, badges, subtle dividers | `#C5A059` | Use `#9A742E` (darkened gold) for small text on light ivory to maintain >= 4.5:1 AA contrast |
| `--color-ivory` | Primary public catalogue & PDP background | `#FAF7F0` | Pair with `#141210` primary text and `#4A433D` secondary text |
| `--color-maroon` | Traditional accents, bridal highlights, secondary CTAs | `#722F37` | Pair with `#FFFFFF` or `#FAF7F0` text (>= 7.5:1 contrast) |
| `--color-white` | Product card surfaces, modals, crisp contrast blocks | `#FFFFFF` | Subtle `#E8E1D5` warm border to separate from `#FAF7F0` background |

### 2.2 Typography System

| Purpose | Proposed Font | Weights | Line-Height / Tracking |
|---|---|---|---|
| English Headings (`h1`–`h4`) | `Playfair Display` (or `Cormorant Garamond`) | 500, 600, 700 | Tight (`1.15–1.25`), subtle tracking |
| English Body & UI | `Inter` | 400, 500, 600 | Comfortable (`1.5–1.6`) |
| Telugu (Headings & Body) | `Noto Sans Telugu` | 400, 500, 600, 700 | Generous (`1.6–1.75`) to prevent vowel-diacritic clipping |

- Load via `next/font/google` with `display: 'swap'` and explicit fallback metrics to avoid CLS.

---

## 3. Responsive Layout & Breakpoints (`REQ-DES-004`)

| Viewport Class | Width | Product Grid Columns | Header / Navigation Behaviour |
|---|---|---|---|
| **Mobile** | `< 768px` (tested at `375px`) | 2 columns (compact cards) or 1 column (featured) | Compact bar (Logo, Search, Wishlist, Menu); slide-over drawer with accordion categories |
| **Tablet** | `768px – 1023px` (tested at `768px`) | 2–3 columns; collapsible filter drawer | Compact/tablet nav with accessible touch mega menu |
| **Desktop** | `>= 1024px` (tested at `1440px`) | 3–4 columns + persistent left filter sidebar on listings | Full horizontal navigation + rich multi-column Mega Menu with category thumbnails |

---

## 4. Key Component UX Patterns

### 4.1 Product Card Anatomy
- **Aspect Ratio:** Consistent `4:5` or `1:1` container (`object-cover` with warm `#FAF7F0` backdrop) preventing card height jitter.
- **Top Badges:** Subtle Availability badge (`In Stock`, `Made to Order`, `Out of Stock`) + Wishlist heart toggle (`aria-pressed`).
- **Body:** Material/Category eyebrow, bilingual Product Title (clamped to 2 lines), optional key spec pill (e.g., `22K • 18.4g` if populated), and **"Price on Enquiry"** micro-label with hover/focus WhatsApp quick-enquire icon.

### 4.2 Product Details Page (PDP) Gallery & Zoom
- Vertical or bottom thumbnail strip (1–5 images + optional video badge).
- Desktop hover/click zoom + keyboard-accessible lightbox modal (`Escape` to close, Arrow keys to cycle images).
- Video player displays poster immediately, loads video lazily/on play, and shows muted/play/pause controls.

### 4.3 Search, Filters & `Load More`
- Mobile filters open in a bottom/side drawer with explicit **"Apply Filters"** and **"Clear All"** buttons.
- Active filter chips shown above grid for instant single-tap removal.
- Loading state displays matching card skeletons (`animate-pulse`, reduced-motion safe) matching exact grid geometry (`CLS <= 0.1`).

---

## 5. Motion & Video UX Rules (`REQ-DES-005`, `REQ-MED-003`)

- **Motion Library:** Use `Motion` (`framer-motion` / `motion/react`) strictly for lightweight GPU-composited properties (`transform`, `opacity`) — hero reveals, drawer slides, subtle card hover lifts, and mega-menu transitions.
- **Reduced Motion:** Wrap animated sections in `<MotionConfig reducedMotion="user">` and provide CSS `@media (prefers-reduced-motion: reduce)` fallbacks. Hero/promotional videos automatically swap to static high-resolution poster images when `prefers-reduced-motion: reduce` is active.
- **Zero Blocking Motion:** Never delay initial First Contentful Paint or Largest Contentful Paint with entrance opacity=0 timers on above-the-fold hero elements.

---

## 6. Accessibility Standards — WCAG 2.2 AA (`REQ-DES-006`)

1. **Colour Contrast:** Minimum `4.5:1` for normal text, `3:1` for large text (`>= 24px` or `>= 18.66px` bold) and UI icons/borders.
2. **Keyboard Navigation:** Every interactive element (mega menu, filter accordions, gallery thumbnails, zoom modal, wishlist button, language toggle, Load More, WhatsApp link) reachable via `Tab` with visible `2px` `#C5A059` / high-contrast focus ring (`focus-visible:outline`).
3. **ARIA & Landmarks:** Proper `<header>`, `<nav aria-label="Main navigation">`, `<main>`, `<footer>`, single `<h1>` per page, sequential heading levels (`h1` -> `h2` -> `h3`), descriptive `alt` text on all product/category images, and `aria-live="polite"` announcements for dynamic filter counts and wishlist toggles.
4. **Touch Targets:** Minimum `44x44px` interactive tap targets on mobile/tablet (WCAG 2.2 Target Size compliance).
5. **Verification:** Automated `axe-core` scan via Playwright on every major public template (`en` and `te`) plus manual keyboard-only walkthrough.
