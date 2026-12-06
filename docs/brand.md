# Huurbaken brand identity

> Huurbaken is a **fictional** company created for a web-development assessment. Nothing here refers to a real organisation.

**Name.** *huur* (Dutch: rent) + *baken* (Dutch: beacon). A guiding light for owners who rent out property and want a clear, calm way to sell it.

**Idea.** A pitched-roof house with an amber beacon above the ridge. The house is a tenanted home; the beacon is the offer that finds the owner. The door is the only warm colour on the building: *someone lives here, and that stays true after the sale*.

## Logo files

All files live in [`public/brand/`](../public/brand) unless noted. They are generated from code by [`scripts/build-brand.mjs`](../scripts/build-brand.mjs) (`npm run brand`), so they are reproducible and never drift from the site.

| File | Use |
| --- | --- |
| `logo-full.svg` | Mark + wordmark on light backgrounds. Wordmark is **outlined to paths**, so it renders identically without the font installed. |
| `logo-reversed.svg` | Mark + wordmark on dark (Harbour Navy) backgrounds. |
| `logo-mark.svg` | Symbol only (avatars, small spaces). |
| `favicon.svg` | Browser-tab icon (navy rounded tile with the paper-white house). |
| `../favicon.ico` | Multi-size ICO fallback (16 / 32 / 48). |
| `../apple-touch-icon.png` | 180 × 180, iOS home screen. |
| `../icon-192.png`, `../icon-512.png`, `../icon-maskable-512.png` | PWA / Android icons (see `public/site.webmanifest`). |

Preview all variants at 16 / 32 / 64 / 256 px with `npm run brand:preview`.

**Clear space:** at least the height of the door around the mark. **Minimum size:** 16 px for the favicon tile, 24 px for the mark, 96 px wide for the full logo.

## Colour

| Token | Name | Hex | Role |
| --- | --- | --- | --- |
| `navy` | Harbour Navy | `#0E2A3A` | Primary, headings, footer, dark buttons |
| `navy-soft` | Navy Soft | `#17384D` | Hover / raised surfaces on navy |
| `amber` | Beacon Amber | `#F2A93B` | Accent and the primary call-to-action |
| `amber-deep` | Amber Deep | `#E39A2B` | CTA hover |
| `paper` | Warm Paper | `#F7F3EC` | Page background |
| `paper-deep` | Paper Deep | `#EFE8DA` | Alternate section background |
| `brick` | Brick | `#A8472F` | Secondary accent (nod to Dutch/German brick housing) |
| `slate` | Slate | `#1D2B36` | Body text |
| `mist` | Mist | `#5B6B76` | Muted text |
| `line` | Line | `#DDD5C4` | Decorative borders |
| `field` | Field | `#6F7F89` | Form-control borders |
| `success` | Success | `#2E7D5B` | Confirmations |
| `danger` | Danger | `#B3261E` | Errors |

Defined once as Tailwind v4 theme tokens in [`src/app/globals.css`](../src/app/globals.css).

### Measured contrast (WCAG 2.x)

| Pairing | Ratio | Needs | Result |
| --- | --- | --- | --- |
| Slate on Paper (body text) | 13.08 : 1 | 4.5 | AAA |
| Navy on Paper (headings) | 13.46 : 1 | 4.5 | AAA |
| Mist on Paper (muted text) | 4.98 : 1 | 4.5 | AA |
| Mist on white (cards) | 5.51 : 1 | 4.5 | AA |
| Navy on Amber (button label) | 7.45 : 1 | 4.5 | AAA |
| Navy on Amber Deep (button hover) | 6.32 : 1 | 4.5 | AA |
| Paper on Navy (footer, hero) | 13.46 : 1 | 4.5 | AAA |
| Amber on Navy (accents) | 7.45 : 1 | 4.5 | AAA |
| Brick on Paper (links/accents) | 5.26 : 1 | 4.5 | AA |
| Success on white | 5.00 : 1 | 4.5 | AA |
| Danger on white | 6.54 : 1 | 4.5 | AA |
| Field border on white | 4.14 : 1 | 3 (UI components) | AA |

Rules that follow from this: amber is **never used as text on a light background** (only navy-on-amber, or amber on navy); brick was darkened from the first draft (`#B5523B`, 4.48 : 1) to `#A8472F` so it passes for small text.

## Typography

| Role | Font | Notes |
| --- | --- | --- |
| Headings, wordmark | **Fraunces** (variable, optical size) | Warm, trustworthy serif. SIL Open Font License. |
| Body, UI | **Manrope** | Clear, slightly geometric sans. SIL Open Font License. |

Both are self-hosted at build time through `next/font`, so visitors make **no requests to Google** (relevant for a German/Dutch audience under GDPR).

## Tone of voice

Calm, concrete, plain language. We explain what happens next instead of shouting about speed; promises are specific (an indicative offer within 48 hours, the tenant simply stays, no agent fees) and every price or percentage on the site is labelled as illustrative test data. Dutch is the default language; English is a full peer, written separately rather than machine-mirrored.
