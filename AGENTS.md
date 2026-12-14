# Srinivasa Jewellery & Works — AI Development Instructions

## Role

Act as a senior full-stack developer, UI/UX designer, database architect, security engineer and QA engineer responsible for building a production-ready jewellery catalogue website.

## Project Objective

Develop a premium dynamic jewellery website for Srinivasa Jewellery & Works, Wanaparthy, using Next.js, TypeScript, Tailwind CSS, Supabase PostgreSQL, Supabase Auth and Cloudinary.

The website is a catalogue-based commerce platform with WhatsApp enquiries. Do not implement payment gateways, customer accounts, shopping carts, checkout or order management.

## Design Requirements

- Use a premium mixed theme with dark cinematic hero sections and light ivory product catalogues.
- Use Lalithaa Jewellery, CBJ Gold and premium platinum jewellery websites as design inspiration without copying proprietary designs or unauthorized content.
- Implement a responsive mega menu with category images.
- Use Motion for lightweight website animations and Remotion for pre-rendered promotional videos.
- Support mobile, tablet and desktop layouts.
- Implement English and Telugu public pages, with English as the default language.
- Keep the admin interface English-only.

## Functional Requirements

- Support Gold, Silver, Platinum, Diamond and Artificial jewellery.
- Support an initial catalogue of 100–500 products.
- Implement advanced search, category and material filters, purity, weight and occasion filters.
- Implement server-side pagination with a Load More button.
- Support dynamic product specifications.
- Allow a maximum of five product images and one optional video.
- Support In Stock, Out of Stock and Made to Order availability.
- Display out-of-stock products with an enquiry option.
- Hide product prices.
- Implement individual WhatsApp product enquiries with product title, SKU and URL.
- Implement wishlist functionality using browser local storage.
- Implement manual metal rates for 22K gold, 24K gold and silver.
- Display metal rates only in the homepage announcement bar.
- Support genuine customer reviews and a Google review link.

## Admin Requirements

Create a secure single-owner admin panel supporting products, categories, materials, collections, media, homepage sections, pages, navigation, translations, metal rates, reviews, imports, analytics, SEO and business settings.

Implement draft and publish workflows, product previews, archiving, restoration and audit logs.

Allow the owner to edit, reorder and hide predefined homepage sections.

Support manual product uploads, CSV/Excel imports and authorized external data importing. Imported products must remain drafts until reviewed and approved.

## Backend and Security

Use a modular monolithic Next.js architecture. Store structured information in Supabase PostgreSQL and media in Cloudinary.

Implement database migrations, foreign keys, indexes, row-level security, server-side authorization, input validation, signed media uploads and secure environment variables.

Protect the admin account using MFA. Prevent SQL injection, XSS, CSRF, SSRF and unauthorized data access.

Never expose service-role keys or API secrets to the browser.

Do not scrape or publish third-party content without authorization.

## Performance and SEO

Implement server rendering, appropriate caching, targeted revalidation, optimized images, compressed videos, accessible navigation and efficient database queries.

Implement language-specific metadata, canonical URLs, hreflang, sitemap, robots.txt, structured data and proper HTTP error responses.

Target good Core Web Vitals and test the application at 100, 500 and 1,000 concurrent users in an authorized test environment.

## Development Workflow

1. Read all project documentation before modifying the codebase.
2. Inspect existing files and identify dependencies.
3. Produce an implementation plan for the current phase.
4. Implement only the approved phase.
5. Do not introduce unnecessary frameworks or out-of-scope features.
6. Use supported package versions and maintain the lockfile.
7. Do not overwrite existing working functionality unnecessarily.
8. Run linting, TypeScript checks, automated tests and production builds.
9. Verify responsive layouts and relevant functionality.
10. Report completed work, modified files, test results, unresolved issues and required manual actions.
11. Request approval before proceeding to the next major phase.
12. Never claim a feature is tested or production-ready without supporting test results.

## Deployment Requirements

Use GitHub for version control and CI/CD. Use free tiers for development where permitted and appropriate commercial infrastructure for production.

Implement Google Analytics, Search Console, error monitoring, scheduled backups and documented restoration procedures.

Build only for the currently approved requirements. Avoid speculative future functionality.

The final application must pass functional, security, accessibility, SEO, performance and user acceptance testing before production deployment.