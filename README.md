# Huurbaken — website

Bilingual (Dutch + English) website for **Huurbaken**, a *fictional* company that buys rented homes and buildings directly from their owners. Built as a 24-hour build challenge.

**The one job of the site: owners leave their details so Huurbaken can contact them.** Everything — the hero form, the sticky mobile CTA, the three-step request form, the thank-you page, the database and the alert email — serves that.

|  |  |
| --- | --- |
| **Live site (HTTPS)** | https://huurbaken-tan.vercel.app (`noindex`, see below) |
| **Repository** | https://github.com/Rizon-Sunny/Huurbaken |
| **Languages** | Dutch (default, `/nl`) and English (`/en`), with localized URLs |
| **Data** | All company details are fictional test data; the site says so |

---

## Brand identity

Logo files (SVG + favicon) are in [`public/brand/`](public/brand) and the site root. Full notes, usage rules and measured contrast ratios: [`docs/brand.md`](docs/brand.md).

| File | What |
| --- | --- |
| [`public/brand/logo-full.svg`](public/brand/logo-full.svg) | Logo (mark + wordmark) on light backgrounds, text outlined to paths |
| [`public/brand/logo-reversed.svg`](public/brand/logo-reversed.svg) | Logo on dark backgrounds |
| [`public/brand/logo-mark.svg`](public/brand/logo-mark.svg) | Symbol only |
| [`public/brand/favicon.svg`](public/brand/favicon.svg) | Favicon (SVG) |
| [`public/favicon.ico`](public/favicon.ico) | Favicon (ICO 16/32/48) |
| `public/apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Touch / PWA icons |

**Concept:** *huur* (rent) + *baken* (beacon). A pitched-roof house with an amber beacon above the ridge: a guiding light for owners.

**Colours**

| Name | Hex | Role |
| --- | --- | --- |
| Harbour Navy | `#0E2A3A` | Primary, headings, footer |
| Beacon Amber | `#F2A93B` | Accent, primary call-to-action |
| Warm Paper | `#F7F3EC` | Page background |
| Brick | `#A8472F` | Secondary accent |
| Slate | `#1D2B36` | Body text |
| Mist | `#5B6B76` | Muted text |
| Navy Soft / Amber Deep / Paper Deep / Line / Field | `#17384D` / `#E39A2B` / `#EFE8DA` / `#DDD5C4` / `#6F7F89` | Hover, alternate surface, borders |
| Success / Danger | `#2E7D5B` / `#B3261E` | Form feedback |

Every text pairing meets WCAG AA (most AAA); the measured ratios are in [`docs/brand.md`](docs/brand.md).

**Fonts:** **Fraunces** (headings) and **Manrope** (body), both SIL OFL, self-hosted at build time via `next/font` (no requests to Google at runtime).

---

## Quick start

Requires Node 20+ (developed on Node 26) and npm.

```bash
npm install
npm run dev          # http://localhost:3000  → redirects to /nl or /en by browser language
```

No keys are needed to run it: in development the lead form validates everything and **logs** the (masked) lead to the terminal instead of storing it. For the real pipeline, copy [`.env.example`](.env.example) to `.env.local` and fill it in.

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js dev server, production build, production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generates route types, then `tsc --noEmit` (strict) |
| `npm test` | Vitest: translation parity + lead validation |
| `npm run test:e2e` | Playwright (desktop + Pixel 7) incl. axe accessibility checks. Locally reuse an installed browser: `PW_CHANNEL=msedge npm run test:e2e` (or `chrome`); otherwise run `npx playwright install chromium` once |
| `npm run brand` | Regenerates every logo / favicon / icon file from `scripts/build-brand.mjs` |
| `npm run brand:preview` | Renders a brand sheet PNG (logo at 16–256 px, palette) |

---

## How the lead pipeline works

```
Visitor ─► hero quick-start (type + postcode) ─► /sell  3-step form
             Property ─► Situation ─► Contact + consent
                                 │
                       submitLead (server action)
                                 │
   1. validate with the same zod schema the browser used (NL postcode / DE PLZ, phone, e-mail)
   2. silently drop bots: hidden honeypot field, or a submit faster than 2.5 s
   3. rate-limit: 5 / 15 min per hashed IP, 3 / 60 min per e-mail
   4. insert into Supabase `leads`  (RLS on, no policies → only the server key can touch it)
   5. e-mail the team via Resend    (best effort: a mail failure never loses or blocks the lead)
                                 │
                         /thank-you  (noindex, localized)
```

- **Privacy:** no analytics, no trackers, no third-party fonts. The only cookie is the functional `NEXT_LOCALE` language preference. IPs are stored only as a salted hash. Each lead stores a consent timestamp and the privacy-text version.
- **Fail-safe:** in production, if Supabase is not configured the action returns an error rather than pretending to accept a lead.
- **Database:** [`supabase/schema.sql`](supabase/schema.sql) (run once in the Supabase SQL editor).

### Deploying (Vercel + Supabase + Resend)

1. **Supabase** → new project → SQL editor → run `supabase/schema.sql`. Copy the *Project URL* and the *service_role* key.
2. **Resend** → create an API key. (Without a verified domain Resend only delivers to your own account address, which is fine for the internal alert.)
3. **Vercel** → *Add New → Project* → import this repository → set the environment variables from `.env.example`:
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`, `IP_HASH_SALT`, `NEXT_PUBLIC_SITE_URL` (the final `https://…` URL; redeploy after setting it). Add `NEXT_PUBLIC_SITE_URL` as a plain *config* variable: Vercel refuses a secret one with a `NEXT_PUBLIC_` prefix.
4. Submit a test lead on the live site and confirm the row in Supabase and the e-mail.

**Deployed state:** Vercel project `huurbaken` (Git-connected, every push to `main` deploys) + Supabase project in Frankfurt. The lead pipeline was verified end to end on the live HTTPS URL with a test lead (stored, then deleted). The Resend alert is optional and is **not** configured on this deployment, so leads are stored but no e-mail is sent until `RESEND_API_KEY` and `LEAD_NOTIFY_EMAIL` are added.

`NEXT_PUBLIC_ALLOW_INDEXING` stays `false` (the default): Huurbaken is fictional, so the deployed site is `noindex` while keeping the full SEO structure.

---

## Internationalisation

- `next-intl` with `localePrefix: "always"`, default `nl`. First visit uses `Accept-Language`; the choice is remembered in a functional cookie.
- **Localized URLs** — `/nl/verkopen` ↔ `/en/sell`, `/nl/hoe-het-werkt` ↔ `/en/how-it-works`, … defined once in [`src/i18n/routing.ts`](src/i18n/routing.ts). The language switch keeps the visitor on the same page.
- All copy lives in [`messages/nl.json`](messages/nl.json) and [`messages/en.json`](messages/en.json); keys are type-checked against the English file. **A test fails if the two files differ** in keys, placeholders or markup tags, or if a Dutch string was left identical to the English one.
- Per page and per language: `<html lang>`, localized `<title>`/description, canonical + `hreflang` alternates (incl. `x-default`), Open Graph/Twitter image per language, sitemap with alternates, JSON-LD (`Organization` on the home page, `FAQPage` on the FAQ).

## Quality

Measured on a production build (`next build && next start`), Lighthouse mobile defaults:

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| `/nl` (home) | 100 | 100 | 100 | 100 ¹ |
| `/en/sell` (form) | 99 | 100 | 100 | — ¹ |

LCP 0.8–0.9 s, CLS 0. ¹ With `NEXT_PUBLIC_ALLOW_INDEXING=true`; the default `noindex` deployment deliberately fails Lighthouse's "page is crawlable" audit.

Automated checks (`npm run lint && npm run typecheck && npm test && npm run test:e2e`): strict TypeScript, ESLint, 15 unit tests, 46 end-to-end tests on desktop and phone — locale detection, language switch, 404, validation errors, the full submit flow, **axe WCAG 2.2 A/AA on 12 pages with no serious or critical violations**, and **no horizontal overflow on 20 pages at 320 / 375 / 768 / 1024 / 1280 / 1440 px**.

Not done: a manual screen-reader pass, a real-device test matrix, and a native-speaker review of the Dutch copy.

## Project map

```
messages/            nl.json, en.json — all copy
src/
  app/[locale]/      pages (home, sell, how-it-works, what-we-buy, about, faq, contact,
                     privacy, legal-notice, thank-you), 404, per-language OG image
  app/sitemap.ts, robots.ts
  actions/           submit-lead.ts — the server action
  components/        Header, Footer, LeadForm, QuickStart, LangSwitcher, Logo, …
  i18n/              routing (localized slugs), navigation, request config
  lib/               lead-schema (zod), supabase, email, seo, site config
  proxy.ts           locale negotiation (Next 16 "proxy", formerly middleware)
supabase/schema.sql  leads table + row level security
scripts/             build-brand.mjs, preview-brand.mjs
tests/               Vitest   ·   e2e/  Playwright + axe
docs/                brand.md, credits.md, ai-workflow.md
```

## Built with

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · next-intl · zod + react-hook-form · Supabase · Resend · Vitest · Playwright + axe-core. Credits and licences: [`docs/credits.md`](docs/credits.md). No stock photos are used — visuals are original SVG illustrations.

## How AI was used

Built with Claude Code as a pair-programmer: I set the scope and priorities, Claude planned, wrote and tested in reviewable commits, and automated checks (types, parity and validation tests, e2e, axe, Lighthouse) decide whether something is done. Details, including two real bugs the loop caught: [`docs/ai-workflow.md`](docs/ai-workflow.md).

## Notes

- Huurbaken GmbH is **fictional**. Names, address, phone, registry numbers, figures and testimonials are test data; the privacy policy and legal notice are placeholder text and would need legal review for a real company.
- `AGENTS.md` is generated by Next.js for AI coding agents working in the repo.
