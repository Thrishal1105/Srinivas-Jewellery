# Srinivasa Jewellery & Works — Source Requirements

## 1. Project Information

- Project Name: Srinivasa Jewellery & Works
- Development Agency: AutomateZero
- Business Location: Wanaparthy, Telangana, India
- Project Type: Dynamic jewellery catalogue and enquiry platform
- Development Tool: Google Antigravity
- Architecture: Modular monolithic Next.js application
- Document Version: 1.0
- Business Requirements Status: Confirmed
- Development Status: Not started

## 2. Project Overview

Develop a premium, responsive, secure and production-ready jewellery website with a backend, database, media storage and an administrative content management system.

Customers should be able to explore jewellery, browse collections, search products, apply filters, save favourites and contact the business owner through WhatsApp.

The business owner should independently manage website content, products, categories, collections, images, videos, metal rates and business information without modifying source code.

The platform is a catalogue-based e-commerce website without online payments, customer registration, shopping carts or checkout.

## 3. Business Objectives

- Establish a premium digital presence.
- Increase customer enquiries and physical store visits.
- Improve local SEO and Google Business Profile visibility.
- Allow independent website management by the business owner.
- Deliver a secure, scalable and maintainable application.
- Minimize infrastructure costs during development.
- Build only for currently approved requirements.

## 4. Confirmed Phase 1 Requirements

| Requirement | Confirmed Decision |
|---|---|
| Business | Srinivasa Jewellery & Works |
| Jewellery Types | Gold, Silver, Platinum, Diamond and Artificial Jewellery |
| Product Pricing | Hidden |
| Customer Accounts | Not required |
| Initial Product Capacity | 100–500 products |
| Website Languages | English and Telugu |
| Design | Mixed cinematic dark and light premium design |
| Metal Rates | Manually updated |
| Payment Gateway | Not required |
| Purchase Method | WhatsApp enquiries |
| Admin Panel | Required |

## 5. Confirmed Phase 2 Requirements

| Requirement | Confirmed Decision |
|---|---|
| Admin Access | Single admin — business owner |
| Product Availability | In Stock, Out of Stock, Made to Order |
| Product Uploads | Manual, bulk import and authorized data importer |
| Product Media | Maximum five images and one optional video |
| Search and Filters | Advanced search, material, purity, weight and occasion filters |
| Wishlist | Local browser storage without customer login |
| WhatsApp Enquiries | Individual product enquiries |
| Telugu Translation | AI-assisted translation with manual editing |
| Metal Rates | 22K gold, 24K gold and silver |
| Customer Reviews | Genuine reviews and Google review link |
| Homepage Management | Edit, reorder and hide sections |
| Custom Jewellery Requests | Direct WhatsApp contact |
| Infrastructure Budget | Free tiers for development and testing |

## 6. Confirmed Phase 3 Requirements

| Requirement | Confirmed Decision |
|---|---|
| Navigation | Premium mega menu with category images |
| Product Listing | Load More button |
| Product Specifications | Dynamic specifications based on jewellery type |
| Out-of-Stock Products | Display with availability status and enquiry option |
| Metal Rate Display | Homepage announcement bar only |
| Default Language | English |
| Admin Language | English only |
| Promotional Videos | Hero, collection and optional product videos |
| Analytics | Basic admin analytics and Google Analytics |
| Backups | Scheduled backups with restoration procedures |
| Future Expansion | Build only for current requirements |
| Development Approach | Google Antigravity only |

## 7. Reference Websites

Use the following websites as design inspiration:

- Lalithaa Jewellery
- CBJ Gold
- Premium platinum jewellery websites
- Other premium Indian and international jewellery websites

Study their:

- Navigation and mega menus
- Homepage layouts
- Product presentation
- Jewellery collections
- Product details
- Typography
- Visual hierarchy
- Mobile responsiveness
- Animations and promotional videos

Do not directly copy proprietary designs, branding, copyrighted images or unauthorized product descriptions.

Exact reference website URLs must be provided or verified before detailed UI research.

## 8. UI/UX Design Requirements

### Design Direction

- Premium luxury jewellery appearance.
- Dark cinematic homepage hero.
- Light ivory product catalogue.
- Traditional Indian craftsmanship combined with modern design.
- Elegant typography.
- High-quality product photography.
- Smooth, lightweight animations.
- Mobile-first responsive layouts.
- Consistent spacing and reusable UI components.

### Proposed Colour Palette

| Colour | Hex Code |
|---|---|
| Premium Black | #141210 |
| Gold | #C5A059 |
| Ivory | #FAF7F0 |
| Maroon | #722F37 |
| White | #FFFFFF |

### Proposed Typography

- English headings: Playfair Display or Cormorant Garamond.
- English body: Inter.
- Telugu: Noto Sans Telugu.

These are proposed design defaults and may be refined after reviewing the original business branding.

### Animation Requirements

- Use Motion and CSS for website animations.
- Use Remotion for promotional video composition.
- Avoid excessive animations that reduce performance.
- Respect reduced-motion preferences.
- Ensure accessible keyboard navigation and appropriate colour contrast.
- Target WCAG 2.2 AA accessibility.

## 9. Website Pages and Routes

Public pages must support English and Telugu language prefixes.

| Page | Route |
|---|---|
| Home | /[locale] |
| All Jewellery | /[locale]/jewellery |
| Material Listing | /[locale]/jewellery/[material] |
| Category Listing | /[locale]/category/[slug] |
| Product Details | /[locale]/product/[slug] |
| Collections | /[locale]/collections |
| Collection Details | /[locale]/collections/[slug] |
| Search | /[locale]/search |
| Wishlist | /[locale]/wishlist |
| About Us | /[locale]/about |
| Services | /[locale]/services |
| Contact Us | /[locale]/contact |
| Privacy Policy | /[locale]/privacy-policy |
| Terms and Conditions | /[locale]/terms |
| Admin Panel | /admin |

Supported locales:

- en — English
- te — Telugu

English is the default language. Admin routes remain English-only.

Invalid routes and unpublished products must return appropriate HTTP 404 responses.

## 10. Header and Navigation

Implement a premium responsive header containing:

- Business logo.
- Homepage navigation.
- Jewellery mega menu.
- Category images.
- Collections navigation.
- About Us.
- Services.
- Contact Us.
- Product search.
- Wishlist icon.
- English and Telugu language switcher.
- Mobile navigation menu.

The owner should be able to manage navigation labels, links, category images and ordering.

The mega menu must support keyboard navigation, mobile interaction and accessible focus management.

## 11. Homepage Sections

Implement the following homepage sections:

1. Announcement bar displaying metal rates.
2. Header and navigation.
3. Cinematic hero video or image banner.
4. Shop by jewellery type.
5. Shop by category.
6. New arrivals.
7. Featured collections.
8. Promotional jewellery video.
9. Bestselling products.
10. Custom jewellery and repair services.
11. About the business.
12. Quality and craftsmanship.
13. Genuine customer reviews.
14. Store location and Google Maps.
15. Footer and social media links.
16. Floating WhatsApp button.

Use predefined CMS section types rather than a complete drag-and-drop website builder.

The admin must be able to edit, reorder, enable and disable applicable homepage sections.

Navigation, footer and floating WhatsApp controls should be managed through separate site settings.

## 12. Jewellery Classification

### Jewellery Types

- Gold
- Silver
- Platinum
- Diamond
- Artificial Jewellery

Diamond may also be represented as a gemstone attribute for products made with other metals. The database must distinguish base material from gemstone information where appropriate.

### Product Categories

- Necklaces
- Chains
- Earrings
- Rings
- Bangles
- Bracelets
- Anklets
- Pendants
- Mangalsutras
- Nose Pins
- Bridal Sets
- Silver Ornaments
- Fashion Jewellery

Categories must be dynamically managed through the admin panel.

### Collections

- Bridal
- Traditional
- Modern
- Daily Wear
- Festive
- New Arrivals
- Featured Collections

The owner must be able to create additional collections and assign products to multiple collections.

## 13. Product Management

Each product should support:

- Unique product ID.
- Unique SKU.
- URL slug.
- English title.
- Telugu title.
- English description.
- Telugu description.
- Material.
- Category.
- Collections.
- Occasion.
- Dynamic specifications.
- Availability status.
- One to five images.
- One optional video.
- Featured status.
- Bestseller status.
- SEO title and description.
- Image alternative text.
- Publication status.
- Creation and update timestamps.

### Dynamic Specifications

Specifications should depend on the jewellery type.

Examples:

Gold:

- Karat.
- Purity.
- Weight.
- Dimensions.

Silver:

- Purity.
- Weight.
- Dimensions.

Platinum:

- Purity.
- Weight.
- Dimensions.

Diamond:

- Carat.
- Cut.
- Colour.
- Clarity.
- Base metal.

Artificial Jewellery:

- Material.
- Plating.
- Dimensions.
- Design type.

Optional specifications must be hidden from the public product page when empty.

Product attributes used in filters must have validated, consistently typed values and units.

### Availability

- In Stock
- Out of Stock
- Made to Order

Out-of-stock products remain visible and support WhatsApp enquiries.

Exact inventory quantity management is not required.

### Publication Workflow

- Draft.
- Preview.
- Published.
- Archived.
- Restore archived products.

Only published, non-archived products should be accessible publicly.

## 14. Product Listing and Search

Implement:

- Product cards.
- Responsive product grids.
- Product thumbnails.
- Product titles.
- Availability indicators.
- Wishlist controls.
- Product detail navigation.
- WhatsApp enquiry controls where appropriate.
- Load More pagination.
- Loading skeletons.
- Empty states.
- Error states.

### Search

Allow customers to search by:

- Product title.
- SKU.
- Category.
- Material.
- Relevant product descriptions.

### Filters

- Material.
- Category.
- Purity.
- Weight range.
- Occasion.
- Collection.
- Availability.

### Proposed Sorting Options

- Newest first.
- Featured products.
- Product name.

Do not implement price-based sorting or price filters.

Use server-side pagination with stable ordering. Reflect applicable filters in URL parameters.

Avoid loading all products into the browser at once.

## 15. Product Details Page

Display:

- Product image gallery.
- Image zoom.
- Optional product video.
- Product title.
- SKU.
- Material.
- Category.
- Description.
- Dynamic specifications.
- Availability.
- Price on enquiry message.
- WhatsApp enquiry button.
- Wishlist button.
- Product sharing.
- Related products.

Related products and product sharing are recommended supporting features.

Product prices must not be exposed through the public UI, API responses or structured data.

## 16. WhatsApp Integration

Use direct WhatsApp links for individual product enquiries.

The business WhatsApp number must be configurable through admin settings.

Example message:

Hello, I am interested in this jewellery product.

Product: Traditional Gold Necklace

SKU: SJW-GLD-001

Product Link: [Product URL]

Please share the price and availability.

Thank you.

Requirements:

- Include product title, SKU and URL.
- Properly encode the message.
- Support mobile and desktop devices.
- Provide a floating WhatsApp contact button.
- Support general business enquiries.
- Support custom jewellery and repair enquiries.
- Track WhatsApp button clicks through analytics.
- Do not require customer registration.

WhatsApp clicks do not confirm completed conversations or sales.

## 17. Wishlist

Implement wishlist functionality using browser local storage.

Requirements:

- Add products to favourites.
- Remove products from favourites.
- Display saved products on the wishlist page.
- Persist wishlist after browser refresh.
- Handle unavailable or archived products safely.
- Do not require customer accounts.
- Do not store customer wishlists in the database.

Wishlists are device- and browser-specific.

## 18. Admin Panel

The admin panel must support a single authorized business owner.

The interface must be English-only and responsive across mobile, tablet and desktop.

### Admin Modules

1. Dashboard.
2. Product Management.
3. Material Management.
4. Category Management.
5. Collection Management.
6. Media Library.
7. Homepage Management.
8. Page Management.
9. Navigation Management.
10. Translation Management.
11. Metal Rate Management.
12. Customer Review Management.
13. Bulk Product Import.
14. Authorized Data Importer.
15. Analytics.
16. SEO Management.
17. Business Settings.
18. Admin Security.
19. Activity Logs.
20. Backup Status and Recovery Documentation.

### Admin Dashboard

Display applicable metrics:

- Total products.
- Published products.
- Draft products.
- In-stock products.
- Out-of-stock products.
- Made-to-order products.
- Total categories.
- Total collections.
- Website visitors.
- Popular products.
- WhatsApp clicks.
- Recent administrative activities.

### Product Administration

Support:

- Create products.
- Edit products.
- Upload media.
- Reorder product images.
- Select primary image.
- Generate Telugu translations.
- Edit translations.
- Preview products.
- Publish products.
- Archive products.
- Restore products.
- Search and filter products.
- Bulk import.
- Bulk editing where appropriate.

### Content Management

The owner must be able to manage:

- Homepage text.
- Homepage banners.
- Promotional videos.
- Featured products.
- Featured collections.
- About Us content.
- Services content.
- Contact information.
- Store location.
- Business hours.
- Social media links.
- WhatsApp number.
- Business logo.
- Navigation.
- Footer.
- SEO metadata.
- Privacy Policy.
- Terms and Conditions.

## 19. Metal Rate Management

The admin must manually update:

- 22K gold rate.
- 24K gold rate.
- Silver rate.

Requirements:

- Store rates in INR.
- Store the measurement unit explicitly.
- Proposed display unit: price per gram.
- Validate numeric values.
- Record update date and time.
- Retain historical updates internally.
- Display current rates only in the homepage announcement bar.
- Clearly display the last updated timestamp.
- Avoid presenting stale rates as live market rates.

No automatic rate API or dedicated public metal rate page is required.

## 20. Multilingual Requirements

Use English and Telugu for public website content.

Use next-intl for localization and language-specific routes.

### Static Interface Content

Maintain translation files:

- en.json
- te.json

Translate navigation, buttons, labels, filters, messages and interface elements.

### Dynamic Content

Store bilingual content in the database for:

- Products.
- Categories.
- Collections.
- Homepage sections.
- Editable pages.
- SEO metadata.

### AI Translation

Use Gemini API for AI-assisted Telugu translation.

Workflow:

1. Admin enters English content.
2. Admin requests Telugu translation.
3. AI generates a Telugu draft.
4. Admin reviews and edits the translation.
5. Approved translations are stored in the database.

Translation requests must run server-side.

Provide manual editing and graceful failure handling.

Do not translate content dynamically for every website visitor.

The implementation must define a consistent fallback policy for missing Telugu content and prevent misleading language-specific SEO metadata.

## 21. Product Import and Authorized Data Collection

Support three product ingestion methods:

1. Manual product creation.
2. CSV/Excel bulk import.
3. Authorized external data importer.

### Importable Information

- Product title.
- Description.
- Category.
- Material.
- Specifications.
- Product images.
- Product video where authorized.
- Original source reference.

### Import Workflow

1. Receive approved data source.
2. Extract and normalize data.
3. Validate required fields.
4. Validate media permissions.
5. Detect duplicate SKUs and products.
6. Upload approved media to Cloudinary.
7. Generate or prepare Telugu translations.
8. Save imported products as drafts.
9. Present validation and error reports.
10. Allow admin review.
11. Publish only after approval.

### Import Security and Compliance

- Use only authorized sources.
- Respect applicable terms and access restrictions.
- Do not bypass authentication or CAPTCHAs.
- Apply source-specific rate limits.
- Validate external URLs.
- Prevent SSRF.
- Restrict importer access to approved sources.
- Validate imported file sizes and content.
- Sanitize imported descriptions.
- Record source and permission information.
- Handle retries and partial import failures.
- Prevent duplicate creation on repeated imports.

Use Cheerio or Playwright where appropriate.

Long-running imports should use a controlled background or local administrative workflow rather than relying on a single long-running serverless request.

Reference websites are design inspiration unless permission to import their content has been established.

The exact source-specific importer remains dependent on verified URLs and permissions.

## 22. Media Management

Use Cloudinary for image and video storage, optimization and CDN delivery.

Use Supabase PostgreSQL for structured media references.

Do not store large image or video binary files directly in PostgreSQL.

### Media Metadata

Store:

- Cloudinary public ID.
- Secure delivery URL.
- Resource type.
- File format.
- Dimensions.
- File size.
- Alternative text.
- Source and usage permission where applicable.
- Creation timestamp.

### Media Features

- Signed uploads.
- Image preview.
- Video preview.
- Image ordering.
- Primary image selection.
- Media reuse.
- Responsive image transformations.
- Automatic format optimization.
- Compression.
- Lazy loading.
- Safe deletion and reference checks.

### Proposed Performance Targets

| Media Type | Target Delivered Size |
|---|---|
| Product Thumbnail | 30–100 KB |
| Product Display Image | 100–300 KB |
| High-Resolution Zoom Image | 300–800 KB |
| Homepage Banner | 150–500 KB |
| Hero Video | Ideally 2–5 MB per delivered version |

These are optimization targets rather than strict upload limits.

Preserve jewellery details and image quality.

Use WebP, AVIF, MP4 and WebM where appropriate.

## 23. AI Video and Remotion

Create realistic promotional jewellery videos using Google Flow/Veo.

Use Remotion for:

- Logo animations.
- Brand text.
- Cinematic transitions.
- Promotional compositions.
- Gold jewellery showcases.
- Platinum chain showcases.
- Bridal collection showcases.

Video placements:

- Homepage hero.
- Collection pages.
- Promotional homepage sections.
- Optional product videos.

Render promotional videos before publishing.

Do not render videos dynamically for every website visitor.

Implement:

- Poster images.
- Muted playback where appropriate.
- Mobile-friendly delivery.
- Lazy loading.
- Reduced-motion alternatives.
- Accessible playback controls where required.

AI-generated jewellery footage must not be misrepresented as actual shop inventory.

## 24. Customer Reviews

Support:

- Genuine customer reviews.
- Customer display name where permitted.
- Rating.
- Review text.
- Review source.
- Admin approval.
- Google review link.

Do not fabricate customer reviews or ratings.

Display reviews only when the business has permission to reproduce them.

Do not implement a public customer review submission system in the initial scope.

## 25. Technology Stack

The following is the proposed technical baseline.

| Component | Technology |
|---|---|
| Frontend | Next.js App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Admin UI | shadcn/ui |
| Icons | Lucide React |
| Animations | Motion |
| Video Composition | Remotion |
| AI Video | Google Flow/Veo |
| Backend | Next.js Route Handlers and Server Actions |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Database Client | Supabase JS |
| Media Storage | Cloudinary |
| Localization | next-intl |
| Forms | React Hook Form |
| Validation | Zod |
| AI Translation | Gemini API |
| Data Importer | Node.js, Cheerio or Playwright |
| Analytics | Google Analytics 4 |
| SEO Monitoring | Google Search Console |
| Error Monitoring | Sentry |
| Unit Testing | Vitest |
| E2E Testing | Playwright |
| Load Testing | k6 |
| Security Testing | OWASP ZAP |
| Accessibility Testing | axe-core |
| Version Control | GitHub |
| CI/CD | GitHub Actions |
| Hosting | Vercel |
| AI Development Tool | Google Antigravity |

Select compatible, supported package versions during project initialization.

Maintain the dependency lockfile.

Avoid unnecessary dependencies and infrastructure.

## 26. System Architecture

Use a modular monolithic Next.js application.

Architecture flow:

    Customers / Business Owner
                |
         Vercel Hosting/CDN
                |
         Next.js Application
          /              \
    Public Website     Admin Panel
          \              /
          Backend Services
          /       |       \
    Supabase  Cloudinary  Supabase Auth
                |
        External Integrations
        WhatsApp / Gemini / GA4

Architecture principles:

- Server Components where appropriate.
- Client Components only when interaction requires them.
- Server-side data access.
- Reusable service and repository layers.
- Public catalogue caching.
- Targeted cache revalidation after publishing.
- Authenticated and uncached admin operations.
- Separation of public and protected functionality.
- Separate development, staging and production configurations.

Do not introduce Express, Django, microservices, Kubernetes, Redis or a dedicated VPS without a demonstrated requirement.

## 27. Proposed Database Schema

The following is a conceptual schema. Exact SQL definitions must be prepared in database-schema.md and implemented through version-controlled migrations.

### Core Tables

| Table | Purpose |
|---|---|
| profiles | Authorized admin profile |
| products | Main product information |
| product_translations | English and Telugu product content |
| product_media | Product and media relationships |
| materials | Jewellery materials |
| categories | Jewellery categories |
| collections | Jewellery collections |
| product_collections | Product and collection relationships |
| attribute_definitions | Dynamic specification definitions |
| category_attributes | Applicable category specifications |
| product_attributes | Product specification values |
| metal_rates | Current and historical metal rates |
| homepage_sections | Dynamic homepage configuration |
| pages | Editable website pages |
| page_translations | Bilingual page content |
| navigation_items | Navigation and mega menu |
| reviews | Approved customer reviews |
| media_library | Cloudinary media references |
| site_settings | Business and website configuration |
| import_jobs | Import processing status |
| audit_logs | Administrative activities |

### Database Requirements

- Primary keys.
- Foreign keys.
- Unique SKU constraints.
- Unique slug constraints.
- Appropriate indexes.
- Creation and update timestamps.
- Validated numeric attributes.
- Consistent units.
- Publication status.
- Archive and restore support.
- Appropriate deletion restrictions.
- Row-level security.
- Transactional updates where required.
- Maximum five product images and one optional video.
- Public access only to published content.
- Administrative write access only to the authorized owner.

The schema must support all confirmed filters and bilingual content without relying on unvalidated free-text attributes.

No customer account, order, payment or shopping cart tables are required.

## 28. Proposed API Specification

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/products | Paginated products |
| GET | /api/products/[slug] | Product details |
| GET | /api/search | Search and filters |
| GET | /api/categories | Categories |
| GET | /api/collections | Collections |
| GET | /api/metal-rates | Latest rates |
| POST | /api/admin/products | Create product |
| PATCH | /api/admin/products/[id] | Update product |
| DELETE | /api/admin/products/[id] | Archive product |
| POST | /api/admin/media/sign | Signed media upload |
| POST | /api/admin/import | Start validated import |
| GET | /api/admin/import/[id] | Import status |
| POST | /api/admin/translate | Telugu translation |
| PATCH | /api/admin/homepage | Update homepage |
| POST | /api/admin/metal-rates | Update rates |
| PATCH | /api/admin/settings | Update settings |
| GET | /api/admin/analytics | Analytics summary |

Additional management operations may use authenticated Server Actions.

Avoid unnecessary internal HTTP requests from Server Components when direct server-side data access is appropriate.

All protected operations must enforce authentication, authorization and input validation.

These endpoint names are proposed implementation details and may be refined in api-specification.md.

## 29. Authentication and Security

Use Supabase Auth for single-owner administrative authentication.

### Authentication Requirements

- No public admin registration.
- Secure owner account provisioning.
- Admin login.
- Logout.
- Session management.
- Password recovery.
- TOTP multi-factor authentication.
- Protected admin routes.
- Server-side authorization.

### Security Requirements

- PostgreSQL row-level security.
- Parameterized database queries.
- SQL injection prevention.
- XSS prevention.
- CSRF protection.
- SSRF prevention.
- Input validation using Zod.
- Output sanitization where necessary.
- Secure cookies.
- HTTPS.
- Appropriate security headers.
- Content Security Policy.
- Rate limiting.
- Signed media uploads.
- File size and content validation.
- Restricted administrative operations.
- Dependency vulnerability scanning.
- Audit logging.
- Safe error handling.
- Secret management.
- No sensitive information in public responses.

Never expose Supabase service-role keys, Cloudinary API secrets, Gemini API keys or Google service-account credentials to client-side code.

Never commit real credentials to GitHub.

## 30. SEO Requirements

Implement technical, on-page and local SEO.

### Technical SEO

- Dynamic metadata.
- Language-specific page titles.
- Meta descriptions.
- Canonical URLs.
- Hreflang for English and Telugu.
- Dynamic XML sitemap.
- Robots.txt.
- Open Graph metadata.
- Social sharing previews.
- Descriptive image alt text.
- Semantic HTML.
- Accessible heading hierarchy.
- Proper HTTP status codes.
- Redirects for changed product URLs.
- No indexing of private admin pages.
- No indexing of unpublished products.
- Appropriate handling of duplicate filtered URLs.

### Structured Data

Use applicable structured data:

- JewelryStore.
- Organization.
- Product.
- BreadcrumbList.

Do not fabricate product prices, offers, reviews or ratings.

Hidden-price products may not qualify for certain Google shopping rich results.

### Local SEO

Target relevant local searches such as:

- Jewellery shop in Wanaparthy.
- Gold jewellery in Wanaparthy.
- Silver anklets in Wanaparthy.
- Custom gold jewellery.
- Jewellery repair in Wanaparthy.

Use verified business information.

Integrate:

- Google Business Profile.
- Google Maps.
- Google Search Console.
- Consistent business name, address and phone number.

Keyword examples are proposed targets, not verified search-volume research.

## 31. Analytics and Monitoring

Use Google Analytics 4 and basic admin analytics.

Track applicable events:

- Page views.
- Product views.
- Category views.
- Collection views.
- Search activity.
- Wishlist additions.
- WhatsApp clicks.
- Language switching.

The admin dashboard should display:

- Website traffic.
- Popular products.
- Popular categories.
- WhatsApp click counts.
- Product statistics.

Use the Google Analytics Data API through secure server-side integration.

Use Sentry for error monitoring and an appropriate uptime monitoring solution.

Do not send personal information or sensitive customer messages to analytics services.

Implement appropriate privacy disclosures and consent handling where applicable.

## 32. Performance Requirements

Implement:

- Server-side pagination.
- Optimized database queries.
- Database indexes.
- Appropriate connection pooling.
- CDN delivery.
- Responsive images.
- Lazy loading.
- Compressed videos.
- Optimized fonts.
- Minimal client-side JavaScript.
- Lightweight animations.
- Code splitting where useful.
- Public page caching.
- Targeted cache invalidation.

### Proposed Performance Targets

| Metric | Target |
|---|---|
| Largest Contentful Paint | At most 2.5 seconds |
| Interaction to Next Paint | At most 200 milliseconds |
| Cumulative Layout Shift | At most 0.1 |
| Lighthouse Performance | 90+ proposed lab target |
| Catalogue API p95 | Below 500 milliseconds under agreed normal workload |
| Request Error Rate | Below 1% under agreed load test workload |

Core Web Vitals targets should be evaluated using real-user measurements when sufficient production data becomes available.

These are proposed acceptance targets, not measured results.

## 33. Scalability Requirements

Initial catalogue capacity: 100–500 products.

Perform authorized load testing at:

- 100 concurrent virtual users.
- 500 concurrent virtual users.
- 1,000 concurrent virtual users.

Measure:

- Response time.
- Requests per second.
- Error rate.
- Database utilization.
- Database connections.
- Server resource usage where observable.
- CDN and media bandwidth.
- Cache effectiveness.

Use realistic browsing and search scenarios.

Do not claim that free hosting supports these traffic levels without actual testing.

Run load tests only in authorized environments and within provider usage policies.

Upgrade infrastructure based on measured bottlenecks.

## 34. Backup and Disaster Recovery

Implement scheduled backups and documented restoration procedures.

### Proposed Backup Schedule

| Operation | Frequency |
|---|---|
| Database Backup | Daily |
| Media Manifest Backup | Daily |
| Original Media Backup | Weekly and after major imports |
| Configuration Backup | After significant changes |
| Source Code Backup | Every GitHub push |
| Backup Retention | 30 days |
| Restoration Testing | Monthly |
| Security Review | Monthly |

Store encrypted backups separately from primary infrastructure.

Maintain recoverable copies of original media outside the primary Cloudinary account.

Proposed recovery objectives:

- Recovery Point Objective: 24 hours.
- Recovery Time Objective: 4 hours.

These objectives depend on the selected production infrastructure and successful restoration testing.

Scheduled backup capabilities may require paid services or separately configured workflows.

## 35. Infrastructure and Budget

### Development Environment

Use free tiers where permitted and within applicable quotas.

- Vercel development hosting.
- Supabase Free.
- Cloudinary Free.
- Gemini API free quota where available.
- GitHub.
- Google Analytics.
- Google Search Console.
- Sentry Free.
- Open-source testing tools.

Target development infrastructure cost: INR 0 per month where feasible.

This excludes AI video generation, development tool subscriptions, domain registration and usage overages.

### Production Environment

Use hosting and service plans that permit commercial usage.

Vercel Hobby must not be assumed suitable for the live commercial client website.

Evaluate:

- Commercial hosting.
- Database capacity.
- Media storage.
- CDN bandwidth.
- AI translation usage.
- Backup storage.
- Monitoring.
- Domain registration.
- Applicable licensing.
- Taxes and usage overages.

Previously discussed illustrative budget:

- Commercial hosting: INR 1,800/month.
- Database: INR 0/month if an eligible free plan is sufficient.
- Media: INR 0/month if an eligible free plan is sufficient.
- Additional services: INR 300/month.
- Domain: INR 1,000/year.

These figures are planning placeholders, not verified vendor quotations or an approved production budget.

Verify current pricing, commercial eligibility and quotas before deployment.

## 36. Proposed Project Structure

    srinivasa-jewellery/
    ├── AGENTS.md
    ├── README.md
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── src/
    │   ├── app/
    │   │   ├── [locale]/
    │   │   ├── admin/
    │   │   └── api/
    │   ├── components/
    │   │   ├── layout/
    │   │   ├── homepage/
    │   │   ├── products/
    │   │   ├── collections/
    │   │   ├── admin/
    │   │   ├── animations/
    │   │   └── ui/
    │   ├── features/
    │   │   ├── catalogue/
    │   │   ├── search/
    │   │   ├── wishlist/
    │   │   ├── content/
    │   │   ├── media/
    │   │   ├── imports/
    │   │   └── analytics/
    │   ├── lib/
    │   │   ├── supabase/
    │   │   ├── cloudinary/
    │   │   ├── gemini/
    │   │   ├── auth/
    │   │   ├── validation/
    │   │   └── seo/
    │   ├── server/
    │   │   ├── actions/
    │   │   ├── repositories/
    │   │   └── services/
    │   ├── hooks/
    │   ├── types/
    │   ├── i18n/
    │   └── messages/
    │       ├── en.json
    │       └── te.json
    ├── remotion/
    ├── supabase/
    │   ├── migrations/
    │   └── seed.sql
    ├── scripts/
    │   ├── importer/
    │   ├── backup/
    │   └── seed/
    ├── tests/
    │   ├── unit/
    │   ├── integration/
    │   ├── e2e/
    │   └── load/
    ├── public/
    ├── docs/
    ├── prompts/
    └── .github/
        └── workflows/

Create directories when required by the relevant implementation phase. Avoid unnecessary empty modules.

## 37. Environment Configuration

Create .env.example containing placeholders only.

Proposed variables:

    NEXT_PUBLIC_SITE_URL=

    NEXT_PUBLIC_SUPABASE_URL=
    NEXT_PUBLIC_SUPABASE_ANON_KEY=
    SUPABASE_SERVICE_ROLE_KEY=

    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
    CLOUDINARY_API_KEY=
    CLOUDINARY_API_SECRET=

    GEMINI_API_KEY=

    NEXT_PUBLIC_GA_MEASUREMENT_ID=
    GA_PROPERTY_ID=
    GOOGLE_SERVICE_ACCOUNT_EMAIL=
    GOOGLE_PRIVATE_KEY=

    NEXT_PUBLIC_SENTRY_DSN=
    SENTRY_AUTH_TOKEN=

    CRON_SECRET=

Use the appropriate current environment variable conventions for selected SDK versions.

Configure only variables required by the implementation.

Business information should be stored in admin-managed site settings rather than hardcoded across the application.

## 38. Testing Requirements

### Functional Testing

- Public website navigation.
- Mega menu.
- Product listings.
- Product details.
- Search.
- Filters.
- Load More.
- Wishlist persistence.
- WhatsApp enquiries.
- Language switching.
- Metal rates.
- Responsive layouts.

### Admin Testing

- Login and logout.
- MFA.
- Authorization.
- Product creation.
- Product editing.
- Product publishing.
- Archiving and restoration.
- Media uploads.
- Translation.
- Homepage management.
- Category management.
- Bulk import.
- Analytics.

### Security Testing

- SQL injection.
- XSS.
- CSRF.
- SSRF.
- Unauthorized access.
- Database access policies.
- File upload vulnerabilities.
- Session security.
- Dependency vulnerabilities.
- Secret exposure.

### Additional Testing

- Unit testing.
- Integration testing.
- End-to-end testing.
- Browser compatibility.
- Mobile and tablet testing.
- Accessibility testing.
- SEO testing.
- Performance testing.
- Scalability testing.
- Backup restoration testing.
- User acceptance testing.

### Testing Tools

- Vitest.
- Playwright.
- Lighthouse.
- PageSpeed Insights.
- k6.
- OWASP ZAP.
- axe-core.

Security and load testing must be conducted only against authorized environments.

## 39. Deployment Requirements

Deployment workflow:

    Google Antigravity
            |
      Local Development
            |
      GitHub Repository
            |
      GitHub Actions
            |
      Vercel Preview
            |
      Staging Verification
            |
      Production Deployment
            |
      Monitoring and Maintenance

Requirements:

- Version-controlled source code.
- Protected secrets.
- Environment isolation.
- Database migrations.
- Automated linting.
- TypeScript checks.
- Automated tests.
- Production build verification.
- Preview deployment.
- Manual production approval.
- Commercial hosting.
- Custom domain.
- HTTPS.
- Analytics configuration.
- Search Console verification.
- Error monitoring.
- Scheduled backups.
- Documented rollback procedure.

Do not publish test products, placeholder business details or unapproved media to production.

## 40. Development Phases

### Phase 0 — Documentation

- Read AGENTS.md.
- Read source-requirements.md.
- Generate detailed technical documentation.
- Generate phase-specific implementation prompts.
- Identify missing requirements.
- Audit documentation.
- Obtain human approval.

### Phase 1 — Project Setup

- Verify Node.js, npm and Git.
- Initialize Next.js.
- Configure TypeScript.
- Configure Tailwind CSS.
- Configure ESLint.
- Configure shadcn/ui.
- Establish folder structure.
- Establish design tokens.
- Configure localization foundation.
- Create temporary homepage.
- Create environment template.
- Configure basic testing.
- Verify development server and production build.

### Phase 2 — Frontend Development

- Develop premium public website.
- Implement header and mega menu.
- Develop homepage.
- Develop product listings.
- Develop product details.
- Develop collection pages.
- Develop search and filter interfaces.
- Develop wishlist.
- Develop About, Services and Contact pages.
- Implement responsive layouts.
- Use clearly identified sample data until backend integration.
- Verify English and Telugu interfaces.

### Phase 3 — Backend Development

- Configure Supabase.
- Create database migrations.
- Configure database security policies.
- Implement authentication.
- Implement data access services.
- Implement APIs and Server Actions.
- Implement catalogue queries.
- Implement caching and revalidation.
- Integrate frontend with database.

### Phase 4 — Admin Panel

- Develop secure admin dashboard.
- Implement product management.
- Implement category and collection management.
- Implement homepage management.
- Implement page and navigation management.
- Implement media management.
- Implement translation management.
- Implement metal rate management.
- Implement reviews and business settings.

### Phase 5 — Integrations

- Cloudinary.
- Gemini API.
- WhatsApp.
- CSV/Excel import.
- Authorized data importer.
- Remotion promotional videos.
- Google Analytics.
- Google Search Console.
- Sentry.
- Backup automation.

### Phase 6 — Testing and Optimization

- Functional testing.
- Integration testing.
- Security testing.
- Accessibility testing.
- SEO testing.
- Performance optimization.
- Scalability testing.
- Backup restoration.
- Resolve identified issues.
- Obtain business owner approval.

### Phase 7 — Production Deployment

- Configure production infrastructure.
- Configure domain.
- Configure HTTPS.
- Configure production credentials.
- Run migrations.
- Publish approved product data.
- Verify deployment.
- Enable monitoring.
- Enable backups.
- Complete owner handover.

Development must proceed one approved phase at a time.

## 41. Estimated Development Timeline

| Phase | Proposed Effort |
|---|---|
| Project Setup | 1–2 working days |
| Frontend | 4–6 working days |
| Backend | 3–5 working days |
| Admin Panel | 5–8 working days |
| Integrations | 3–5 working days |
| Testing | 3–5 working days |
| Deployment | 1–2 working days |

Total estimated effort: 20–33 working days, excluding documentation preparation and external delays.

This is an initial planning estimate, not a guaranteed completion date.

## 42. Documentation Files to Generate

Create the following documentation based on this source file and AGENTS.md.

### Root

- README.md

### docs/

- project-requirements.md
- feature-specification.md
- system-architecture.md
- database-schema.md
- api-specification.md
- ui-ux-guidelines.md
- admin-panel.md
- media-management.md
- security-checklist.md
- seo-strategy.md
- testing-plan.md
- scalability-plan.md
- backup-recovery.md
- deployment-guide.md
- cost-estimation.md
- implementation-plan.md
- task.md

### prompts/

- 01-project-setup.md
- 02-frontend.md
- 03-backend.md
- 04-admin-panel.md
- 05-integrations.md
- 06-testing.md
- 07-deployment.md

### Documentation Standards

- Assign requirement IDs.
- Include measurable acceptance criteria.
- Maintain traceability to this source document.
- Avoid contradictory specifications.
- Define dependencies between phases.
- Clearly distinguish confirmed requirements from proposed technical decisions.
- Document unresolved dependencies.
- Use Mermaid diagrams where appropriate.
- Maintain progress in task.md.
- Update documentation when approved implementation decisions change.

Do not silently modify confirmed requirements.

## 43. Features Outside Initial Scope

Do not implement:

- Online payment gateway.
- Shopping cart.
- Checkout.
- Customer registration.
- Customer authentication.
- Order management.
- Order tracking.
- Shipping integration.
- Multiple admin accounts.
- Exact inventory quantity management.
- Automatic metal rate API.
- Dedicated public metal rate page.
- Complete drag-and-drop website builder.
- Multi-vendor marketplace.
- Native mobile application.
- Speculative future functionality.

## 44. Manual Inputs and Unresolved Dependencies

The following information must be provided or verified before the relevant development phase:

- Original business logo.
- Final brand colours.
- Verified business name.
- Verified business address.
- Verified phone number.
- WhatsApp Business number.
- Business hours.
- Google Business Profile URL.
- Google Maps location.
- Social media links.
- Actual business service offerings.
- Reference website URLs.
- Actual jewellery product inventory.
- Authorized product images.
- Authorized product descriptions.
- Store photographs.
- Genuine customer reviews.
- Verified jewellery purity and hallmark claims.
- Supabase account.
- Cloudinary account.
- Gemini API credentials.
- Google Analytics property.
- Google Search Console configuration.
- GitHub repository.
- Domain name.
- Commercial hosting plan.
- Backup destination.
- Approved production budget.

Use placeholders or clearly identified sample data during development.

Never fabricate business information, credentials, inventory, certifications or customer reviews.

## 45. Production Acceptance Criteria

The project is ready for production only when:

- All approved website pages work correctly.
- English and Telugu content is verified.
- Mobile, tablet and desktop layouts are verified.
- Product search and filters work correctly.
- Load More pagination works correctly.
- Wishlist persists correctly.
- WhatsApp enquiries contain correct product information.
- Admin authentication and MFA are verified.
- Unauthorized users cannot access administrative operations.
- Product and content management work correctly.
- Media uploads and optimization work correctly.
- Product imports are validated and reviewed.
- Metal rates display correctly.
- SEO metadata and sitemap are verified.
- Accessibility checks are completed.
- Performance targets are evaluated.
- Scalability tests are completed and documented.
- No unresolved critical or high-risk security issues remain.
- Scheduled backups are operational.
- Restoration procedures are successfully tested.
- Analytics and monitoring are configured.
- Actual product information and media permissions are verified.
- Production hosting supports commercial usage.
- The business owner approves the final website.

## 46. AI Development Rules

Google Antigravity must:

1. Read AGENTS.md before starting work.
2. Read the relevant project documentation.
3. Inspect the existing workspace.
4. Prepare an implementation plan.
5. Request approval before major implementation phases.
6. Implement only approved requirements.
7. Preserve existing working functionality.
8. Avoid unnecessary dependencies.
9. Protect secrets and credentials.
10. Use supported package versions.
11. Maintain version-controlled migrations.
12. Run relevant tests after changes.
13. Verify actual browser behaviour.
14. Report created and modified files.
15. Report actual command and test results.
16. Identify unresolved issues.
17. Document required manual actions.
18. Update task.md.
19. Stop after completing the approved phase.
20. Never claim production readiness without supporting evidence.

## 47. Final Source Requirements Status

All three business requirements phases are confirmed.

The approved project is a premium bilingual jewellery catalogue with:

- Next.js frontend and backend.
- Supabase PostgreSQL database.
- Cloudinary media storage.
- Single-owner admin panel.
- Dynamic content management.
- Advanced product search and filtering.
- WhatsApp enquiries.
- Local wishlist.
- Manual metal rates.
- AI-assisted Telugu translation.
- Authorized product importing.
- Cinematic promotional videos.
- SEO.
- Analytics.
- Security.
- Scalability testing.
- Scheduled backups.
- Production deployment procedures.

Technical defaults, database definitions, API routes, performance targets, backup schedules, costs and timelines must be refined in the detailed documentation.

No application implementation, security testing, load testing or production deployment has been completed at this stage.

This document is the consolidated source of truth for generating the detailed project documentation. Any change to confirmed requirements requires human approval.

End of source requirements.