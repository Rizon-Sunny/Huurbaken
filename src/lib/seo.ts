import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type AppPathname, type Locale } from "@/i18n/routing";
import { siteConfig } from "./site";

export function localizedUrl(locale: Locale, href: AppPathname): string {
  const path = getPathname({ locale, href });
  return `${siteConfig.url}${path === "/" ? "" : path}`;
}

type BuildMetadataInput = {
  locale: Locale;
  href: AppPathname;
  title: string;
  description: string;
  /** Skip the "· Huurbaken" title template (used by the homepage). */
  absoluteTitle?: boolean;
};

/** Canonical + hreflang alternates + Open Graph for a page in a given locale. */
export function buildMetadata({
  locale,
  href,
  title: pageTitle,
  description,
  absoluteTitle = false,
}: BuildMetadataInput): Metadata {
  const title = absoluteTitle ? { absolute: pageTitle } : pageTitle;
  const ogTitle = absoluteTitle ? pageTitle : `${pageTitle} · ${siteConfig.name}`;
  const languages: Record<string, string> = Object.fromEntries(
    routing.locales.map((l) => [l, localizedUrl(l, href)]),
  );
  languages["x-default"] = localizedUrl(routing.defaultLocale, href);
  const url = localizedUrl(locale, href);
  // Child pages replace the whole `openGraph` object, which drops the image Next inherits from
  // `[locale]/opengraph-image.tsx`, so point at that per-language image explicitly.
  const image = { url: `${siteConfig.url}/${locale}/opengraph-image`, width: 1200, height: 630, alt: siteConfig.name };

  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: siteConfig.name,
      type: "website",
      locale: locale === "nl" ? "nl_NL" : "en_GB",
      alternateLocale: locale === "nl" ? ["en_GB"] : ["nl_NL"],
      images: [image],
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [image.url] },
  };
}
