# How AI was used

This site was built in one working session with **Claude Code** (Claude Sonnet 5.5) acting as a pair-programmer, with me deciding scope and direction and the tooling verifying the result. This page describes the split honestly, because the point of the exercise is to show an AI-native workflow, not to hide it.

## What I decided

- The brief's priorities: **owners leaving their details is the one conversion that matters**, so the lead pipeline, NL/EN parity, the brand files and a working live deployment are non-negotiable; scroll animations, extra imagery and similar polish are on the cut list.
- The stack and hosting: Next.js (App Router) + Tailwind + next-intl, Supabase for storage, Resend for the alert email, Vercel for hosting.
- The accounts and secrets: GitHub, Supabase, Resend and Vercel are mine. No keys are ever in the repository.
- What counts as done: the verification list in the README.

## What Claude did

1. **Planned first.** A written plan (concept, sitemap, brand, architecture, hour-by-hour timeline, cut list) was agreed before any code was written.
2. **Built in reviewable blocks** with conventional commits, so `git log` reads as the build story: scaffold → brand → i18n → UI system → lead form → pages → tests → polish.
3. **Generated the brand reproducibly.** The logo and favicon set come from a script (`npm run brand`), including outlining the wordmark to SVG paths and measuring colour contrast, rather than from a hand-edited drawing.
4. **Wrote both languages together.** Dutch and English copy were written side by side for every page, not translated afterwards, and a test fails if the two files drift apart.

## How the result is verified (not just generated)

| Check | How |
| --- | --- |
| Type safety | `npm run typecheck` (strict TypeScript, typed message keys, typed routes) |
| Lint | `npm run lint` |
| Translation parity | Vitest: identical keys, placeholders and tags in `nl.json` / `en.json`, no empty strings, copy-paste guard |
| Lead validation | Vitest: error keys, NL/DE postcodes, phone rules, per-step regression guard |
| User flows | Playwright (desktop + Pixel 7): locale detection, language switch keeping the page, 404, validation errors, full three-step submit to the thank-you page, hero quick-start |
| Accessibility | axe-core (WCAG 2.2 A/AA) on 12 pages in both projects, plus inspection of the browser's accessibility tree. A manual screen-reader pass has **not** been done |
| Visual / responsive | Checked in a real browser at phone, tablet and desktop widths |

Two examples of the loop catching real problems: the sticky header's `backdrop-filter` silently collapsed the mobile menu (a fixed-position child of a filtered parent), found by looking at the rendered page; and axe flagged the language links for violating *label in name* (WCAG 2.5.3), which was fixed and is now guarded by the suite.

## What I would not delegate blindly

Legal text (privacy policy, impressum) is clearly marked as placeholder copy for a fictional company and would need a lawyer for a real one. Dutch copy deserves a native-speaker review before any real launch.
