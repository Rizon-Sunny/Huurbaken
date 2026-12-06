/**
 * Huurbaken brand build script
 * ----------------------------
 * Generates every logo / icon asset from code so the identity is reproducible:
 *
 *   public/brand/logo-full.svg        mark + wordmark (navy)           – light backgrounds
 *   public/brand/logo-reversed.svg    mark + wordmark (paper)          – dark backgrounds
 *   public/brand/logo-mark.svg        symbol only
 *   public/brand/favicon.svg          simplified symbol on navy tile   – browser tab
 *   public/favicon.ico                16 / 32 / 48
 *   public/apple-touch-icon.png       180×180 (full-bleed, iOS rounds it)
 *   public/icon-192.png, icon-512.png PWA icons
 *
 * The wordmark is converted to outlined paths (Fraunces SemiBold, SIL OFL) so the SVGs never
 * depend on an installed font.
 *
 * Run:  npm run brand
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import pngToIco from "png-to-ico";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (...p) => join(root, ...p);
mkdirSync(out("public", "brand"), { recursive: true });

export const COLORS = {
  navy: "#0E2A3A",
  amber: "#F2A93B",
  paper: "#F7F3EC",
};

/* ------------------------------------------------------------------ */
/* The symbol: a house with a beacon (the "baken") lighting up above it */
/* ------------------------------------------------------------------ */

/** Full symbol on a 64×64 grid. */
function symbol({ house, door, id }) {
  return `
  <defs>
    <linearGradient id="${id}-l" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${COLORS.amber}" stop-opacity="0"/>
      <stop offset="1" stop-color="${COLORS.amber}" stop-opacity=".95"/>
    </linearGradient>
    <linearGradient id="${id}-r" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${COLORS.amber}" stop-opacity=".95"/>
      <stop offset="1" stop-color="${COLORS.amber}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${id}-g">
      <stop offset="0" stop-color="${COLORS.amber}" stop-opacity=".55"/>
      <stop offset="1" stop-color="${COLORS.amber}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="11" r="10.5" fill="url(#${id}-g)"/>
  <path d="M27.8 11 8 8.2v5.6z" fill="url(#${id}-l)"/>
  <path d="M36.2 11 56 8.2v5.6z" fill="url(#${id}-r)"/>
  <circle cx="32" cy="11" r="3.6" fill="${COLORS.amber}"/>
  <path d="M32 20 58 43h-7v15H13V43H6z" fill="${house}" stroke="${house}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M27.5 58v-8.5a4.5 4.5 0 0 1 9 0V58z" fill="${door}"/>`;
}

/** Simplified symbol for the favicon / app icons (tile background, no beams). */
function tile({ radius, inset = 0 }) {
  const s = 1 - inset * 2;
  const t = inset * 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <title>Huurbaken</title>
  <rect width="64" height="64" rx="${radius}" fill="${COLORS.navy}"/>
  <g transform="translate(${t} ${t}) scale(${s})">
    <path d="M32 19 55 40h-6v14H15V40H9z" fill="${COLORS.paper}" stroke="${COLORS.paper}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M27 54v-8a5 5 0 0 1 10 0v8z" fill="${COLORS.amber}"/>
    <circle cx="32" cy="9.5" r="4.4" fill="${COLORS.amber}"/>
  </g>
</svg>`;
}

/* ---------------------------------------------------------------- */
/* Wordmark → outlined path                                          */
/* ---------------------------------------------------------------- */
const fontFile = readFileSync(
  out("node_modules", "@fontsource", "fraunces", "files", "fraunces-latin-600-normal.woff"),
);
const font = opentype.parse(
  fontFile.buffer.slice(fontFile.byteOffset, fontFile.byteOffset + fontFile.byteLength),
);

const FONT_SIZE = 44;
const BASELINE = 58; // sits on the same ground line as the house
const TEXT_X = 76;
const wordPath = font.getPath("Huurbaken", TEXT_X, BASELINE, FONT_SIZE, { kerning: true });
const wordD = wordPath.toPathData(2);
const bb = wordPath.getBoundingBox();
const FULL_W = Math.ceil(bb.x2 + 2);

function fullLogo({ house, door, text, id, title }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FULL_W} 64" width="${FULL_W}" height="64" role="img" aria-label="${title}">
  <title>${title}</title>${symbol({ house, door, id })}
  <path d="${wordD}" fill="${text}"/>
</svg>
`;
}

function markOnly({ house, door, id, title }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="${title}">
  <title>${title}</title>${symbol({ house, door, id })}
</svg>
`;
}

/* ---------------------------------------------------------------- */
/* Write SVGs                                                        */
/* ---------------------------------------------------------------- */
writeFileSync(
  out("public", "brand", "logo-full.svg"),
  fullLogo({ house: COLORS.navy, door: COLORS.amber, text: COLORS.navy, id: "hb", title: "Huurbaken" }),
);
writeFileSync(
  out("public", "brand", "logo-reversed.svg"),
  fullLogo({ house: COLORS.paper, door: COLORS.navy, text: COLORS.paper, id: "hbr", title: "Huurbaken" }),
);
writeFileSync(
  out("public", "brand", "logo-mark.svg"),
  markOnly({ house: COLORS.navy, door: COLORS.amber, id: "hbm", title: "Huurbaken" }),
);
writeFileSync(out("public", "brand", "favicon.svg"), tile({ radius: 14 }) + "\n");

/* ---------------------------------------------------------------- */
/* Rasterise PNG + ICO                                               */
/* ---------------------------------------------------------------- */
const raster = (svg, size) =>
  sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

const rounded = tile({ radius: 14 });
const fullBleed = tile({ radius: 0 });

// Maskable icon: full-bleed navy with the symbol pulled into the 80% safe zone.
const maskable = tile({ radius: 0, inset: 0.1 });

const [p16, p32, p48, p192, p512, p180, pMask] = await Promise.all([
  raster(rounded, 16),
  raster(rounded, 32),
  raster(rounded, 48),
  raster(rounded, 192),
  raster(rounded, 512),
  raster(fullBleed, 180),
  raster(maskable, 512),
]);

writeFileSync(out("public", "favicon.ico"), await pngToIco([p16, p32, p48]));
writeFileSync(out("public", "icon-192.png"), p192);
writeFileSync(out("public", "icon-512.png"), p512);
writeFileSync(out("public", "icon-maskable-512.png"), pMask);
writeFileSync(out("public", "apple-touch-icon.png"), p180);

console.log(`Brand assets written. Wordmark width: ${FULL_W}px (viewBox ${FULL_W}×64).`);
