import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

// The deployed assessment site is a FICTIONAL company: keep it out of search indexes unless
// NEXT_PUBLIC_ALLOW_INDEXING=true is set. The full SEO structure (metadata, hreflang, sitemap,
// JSON-LD) stays in place so flipping the flag is all that's needed for a real launch.
export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.allowIndexing) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
