/**
 * Renders a PNG "brand sheet" (logos on light/dark, favicon sizes) for quick visual QA.
 * Usage: node scripts/preview-brand.mjs [outputPath]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (...p) => readFileSync(join(root, ...p), "utf8");
const outPath = process.argv[2] ?? join(root, "brand-sheet.png");

// strip xml header, keep nested <svg …> for inlining
const inner = (file) => read("public", "brand", file).trim();
const full = inner("logo-full.svg");
const rev = inner("logo-reversed.svg");
const mark = inner("logo-mark.svg");
const fav = inner("favicon.svg");

const place = (svg, x, y, w, h) =>
  svg.replace(/<svg ([^>]*?)width="[\d.]+" height="[\d.]+"/, `<svg $1x="${x}" y="${y}" width="${w}" height="${h}"`);

const W = 1200;
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="760" viewBox="0 0 ${W} 760">
  <rect width="${W}" height="260" fill="#F7F3EC"/>
  <rect y="260" width="${W}" height="200" fill="#0E2A3A"/>
  <rect y="460" width="${W}" height="300" fill="#FFFFFF"/>
  ${place(full, 60, 50, 805, 160)}
  ${place(rev, 60, 290, 805, 160)}
  ${place(mark, 60, 490, 200, 200)}
  ${place(fav, 330, 490, 200, 200)}
  ${place(fav, 580, 490, 64, 64)}
  ${place(fav, 670, 490, 32, 32)}
  ${place(fav, 730, 490, 16, 16)}
  ${place(full, 580, 600, 322, 64).replace('x="580"', 'x="580"')}
  <rect x="940" y="490" width="200" height="200" fill="#F7F3EC"/>
  ${place(full, 950, 560, 180, 36)}
</svg>`;

const png = await sharp(Buffer.from(sheet), { density: 144 }).png().toBuffer();
writeFileSync(outPath, png);
console.log("wrote", outPath);
