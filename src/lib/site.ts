/**
 * Central, non-translatable site facts. Everything here is FICTIONAL TEST DATA
 * (reserved `.example` domain, placeholder German address, zeroed registry numbers).
 */
export const siteConfig = {
  name: "Huurbaken",
  legalName: "Huurbaken GmbH",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  email: "hallo@huurbaken.example",
  phone: "+49 211 000000",
  phoneHref: "tel:+49211000000",
  address: {
    street: "Musterstraße 1",
    postalCode: "40213",
    city: "Düsseldorf",
  },
  /** The deployed assessment site is noindex by default (fictional company). */
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
  /** Bump when the privacy text changes – stored with every lead's consent record. */
  consentVersion: "2026-12-06",
} as const;
