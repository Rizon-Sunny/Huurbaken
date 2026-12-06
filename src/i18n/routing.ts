import { defineRouting } from "next-intl/routing";

/**
 * Locales + localized pathnames.
 * Internal route keys (left) are English and stable; the public URL differs per locale.
 */
export const routing = defineRouting({
  locales: ["nl", "en"],
  defaultLocale: "nl",
  localePrefix: "always",
  pathnames: {
    "/": "/",
    "/sell": { nl: "/verkopen", en: "/sell" },
    "/how-it-works": { nl: "/hoe-het-werkt", en: "/how-it-works" },
    "/what-we-buy": { nl: "/wat-we-kopen", en: "/what-we-buy" },
    "/about": { nl: "/over-ons", en: "/about" },
    "/faq": { nl: "/veelgestelde-vragen", en: "/faq" },
    "/contact": { nl: "/contact", en: "/contact" },
    "/privacy": { nl: "/privacy", en: "/privacy" },
    "/legal-notice": { nl: "/juridisch", en: "/legal-notice" },
    "/thank-you": { nl: "/bedankt", en: "/thank-you" },
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;
