# Srinivas Jewellery & Works · Studio edition QA

## Verified locally

- Clean npm ci, strict TypeScript and the Next.js production build passed on Linux with Node.js 24. The production server was started on loopback with local fixtures. Tests used Chromium from a separate @sparticuz/chromium installation.
- The suite rendered the six public page types in English and Telugu at 390, 768, 1024 and 1440 px. Checks covered image decoding, document width, noindex, language, alternates, compact navigation and absence of repeated overlays, public demo wording and tracking hooks. All 42 design routes returned canonical and structured markup.
- Keyboard checks covered opening and dismissing search, zoom focus return, normal carousel navigation and a separate reduced-motion pass. Search, material/category/type filtering, sort, empty state, related-item ranking, deduplication, invalid phone input, opt-in map creation and intercepted WhatsApp drafts passed.
- Owner tests covered failed login, blocked anonymous writes, origin rejection, revisions, rates, bilingual editing, gallery ordering, photo reuse, shared replacement, in-use deletion blocking, image cleanup, malformed uploads, rollback, settings propagation and logout. The offline Cloudinary tests used the real SDK with intercepted transport. No cloud credentials were needed.
- The archive includes 51 full-page WebP captures and local test logs under evidence/. The 52 shipped reference WebPs match the previous Cloudinary archive. No product weights or stock were added to seed data.

## Reproduce

Use a fresh disposable fixture copy as described in [project setup](project-setup.md). Run npm run test:cloud and npm run test:model. Install Playwright Chromium with npx playwright install chromium or set CHROME to your browser executable. Start the local fixture server with npm start. In a shell inheriting the same temporary variables, run npm run capture, node tests/keyboard.mjs and then npm test. The last test writes to the throwaway shop. It requires a clean copy. Never run these tests against an initialized database.

## Before a real release

Windows PowerShell execution, real Supabase Auth and RLS, recovery email, connected Cloudinary uploads and invalidation, physical devices, Safari, Firefox, a formal accessibility review and deployment remain unverified. The Google map and WhatsApp requests were intercepted. The exact map pin and store hours are unconfirmed. Hours default to a request to call.

Keep INDEX_SITE=no and restrict access to the private prototype. Noindex is not access control. Before any real launch, replace illustrative imagery with authorized actual photographs, confirm all claims, materials, weights, dimensions, inventory, contacts, store hours and map pin, and validate rates with the business. Verify backups and restore procedures, owner-only permissions, sign-out, reset delivery, HTTPS and provider cleanup on isolated staging. Remove test data and review both languages.
