# Phase 1 Prompt — Project Setup

**Phase Goal:** Initialize the Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui foundation with `next-intl` localization, design tokens, folder structure, `.env.example`, and baseline testing without implementing full Phase 2 UI or Phase 3 backend logic.

## Required Pre-Reading
Read completely before executing:
- `AGENTS.md`
- `docs/project-requirements.md` (`REQ-DES-002`..`003`, `REQ-I18N-001`)
- `docs/ui-ux-guidelines.md`
- `docs/system-architecture.md`
- `docs/deployment-guide.md` (Section 2 `.env.example`)
- `docs/task.md`

## Scope & Tasks
1. Verify local `node`, `npm`, and `git` versions.
2. Initialize Next.js (App Router, TypeScript, Tailwind CSS, ESLint, `src/` directory) preserving `AGENTS.md`, `README.md`, `docs/`, and `prompts/`.
3. Install and configure `shadcn/ui`, `lucide-react`, `next-intl`, `zod`, and `vitest` (plus `@testing-library/react` / `jsdom` if needed for unit smoke test). Maintain the package lockfile.
4. Establish the modular folder structure under `src/` (`app/[locale]`, `app/admin`, `components/ui`, `lib`, `i18n`, `messages/{en,te}.json`, `types`) and keep `tests/unit/` at the **repository root** (alongside `src/`, matching `README.md` Section 3). Avoid creating empty placeholder modules that serve no immediate Phase 1 purpose.
5. Configure proposed Tailwind/CSS design tokens (`#141210`, `#C5A059`, `#FAF7F0`, `#722F37`, `#FFFFFF`) and `next/font/google` typography (`Playfair Display`, `Inter`, `Noto Sans Telugu`).
6. Configure `next-intl` with `en` (default) and `te` using `/en/...` and `/te/...` routes, starter `en.json` and `te.json`, and a temporary clean bilingual landing page verifying routing and font rendering. Implement the `next-intl` request routing interceptor using `src/proxy.ts` (Next.js 16+) or `src/middleware.ts` (Next.js 15) according to the verified Next.js + `next-intl` version compatibility, redirecting `/` -> `/en` and excluding `/admin`, `/api`, `/_next`, and static files from locale routing so `/admin` remains English-only.
7. Create `.env.example` with placeholder keys only (zero real secrets) and update `.gitignore`.
8. Add a minimal Vitest smoke test verifying locale config / design constants.

## Prohibitions (Out of Scope for Phase 1)
- Do NOT build full homepage sections, catalogue pages, or admin panel pages yet.
- Do NOT provision Supabase/Cloudinary/Gemini credentials or commit real `.env` files.
- Do NOT install payment, cart, or out-of-scope libraries.

## Verification & Exit Gate
Run and report actual outputs for:
- ESLint check
- `npx tsc --noEmit`
- `npx vitest run`
- `npm run build` (production build)
- Dev server smoke check on `/en` and `/te`
Update `docs/task.md` Phase 1 checkboxes and stop for human approval before Phase 2.
