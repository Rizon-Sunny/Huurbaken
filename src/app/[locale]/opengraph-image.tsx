import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

/**
 * One Open Graph / link-preview image per language, inherited by every page below `[locale]`.
 * Fraunces (the brand's display face) is embedded from a local file, so nothing is fetched at runtime.
 */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Huurbaken";

const NAVY = "#0E2A3A";
const PAPER = "#F7F3EC";
const AMBER = "#F2A93B";

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "home" });
  const bullets = t.raw("hero.bullets") as string[];

  const [fraunces, logo] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/fraunces-latin-700-normal.woff")),
    readFile(join(process.cwd(), "public/brand/logo-reversed.svg"), "utf8"),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logo).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: NAVY,
          backgroundImage: `radial-gradient(circle at 88% 8%, rgba(242,169,59,0.38) 0%, rgba(242,169,59,0) 46%)`,
          color: PAPER,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders to a PNG, not HTML */}
        <img src={logoSrc} width={322} height={64} alt="" />

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Fraunces",
              fontWeight: 700,
              fontSize: 78,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              maxWidth: 980,
            }}
          >
            {t("hero.title")}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {bullets.map((b) => (
            <div key={b} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, color: PAPER }}>
              <div style={{ display: "flex", width: 14, height: 14, borderRadius: 999, background: AMBER }} />
              {b}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Fraunces", data: fraunces, style: "normal", weight: 700 }],
    },
  );
}
