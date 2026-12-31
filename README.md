# Srinivas Jewellery & Works · Studio edition

**Upgrading from the Cloudinary version?** Use a clean extraction, keep your old folder and copy only your private `.env.local` for connected use. Leave your initialized Supabase database alone. Do not run migration.sql or seed.sql again. An [optional read-only check](database/check-existing.sql) is included.

Start with the [Windows and Cloudinary setup guide](docs/project-setup.md). Extract the complete ZIP, then open PowerShell in this folder. Keep your existing Supabase settings and private .env.local separate from source control.

The bilingual demo catalogue starts with 21 reference designs and blank metal rates. Uploaded photos are public. Use only images approved for public viewing.

## Project map

| Location | Purpose |
| --- | --- |
| [docs](docs/) | Setup, operation, design decisions and verification |
| [database](database/) | [Migration](database/migration.sql) and [optional seed](database/seed.sql) for a fresh database |
| [pages](pages/) | Storefront, routing and owner API |
| [public](public/) | Optimized images and logo |
| [assets](assets/) | Saved branding originals |
| [evidence](evidence/) | Local test screenshots and logs |
| [components](components/) | Bilingual storefront, product browsing and contact flows |
| [tests](tests/) | Browser workflow, offline storage and model checks, screenshot capture |
| Root | Next.js configuration, source modules, runtime seed.json, lockfile and fixture launchers |

## Guides

- [Requirements](docs/requirements.md) and [architecture](docs/architecture.md)
- [Database schema](docs/database-schema.md) and [owner controls](docs/admin-panel.md)
- [Frontend](docs/frontend.md) and [image quality](docs/quality.md)
- [SEO](docs/seo.md) and [testing and deployment](docs/testing-deployment.md)
- [Future specification](docs/future-specification.md)

For offline verification, run `npm.cmd ci` and `npm.cmd run test:cloud`. Follow the setup guide for the disposable local browser tests. Keep fixture settings off production servers.
