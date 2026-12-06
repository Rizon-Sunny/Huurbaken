import type { MetadataRoute } from "next";
import { routing, type AppPathname } from "@/i18n/routing";
import { localizedUrl } from "@/lib/seo";

// Every localized page, each with hreflang alternates. The thank-you page is intentionally excluded.
const EXCLUDED: AppPathname[] = ["/thank-you"];

export default function sitemap(): MetadataRoute.Sitemap {
  const hrefs = (Object.keys(routing.pathnames) as AppPathname[]).filter((h) => !EXCLUDED.includes(h));
  const lastModified = new Date();

  return hrefs.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(locale, href),
      lastModified,
      changeFrequency: href === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: href === "/" ? 1 : href === "/sell" ? 0.9 : 0.6,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, localizedUrl(l, href)])),
      },
    })),
  );
}
