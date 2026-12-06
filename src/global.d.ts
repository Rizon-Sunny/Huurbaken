import type { routing } from "@/i18n/routing";
import type en from "../messages/en.json";

// Type-safe translation keys: `t("hero.title")` is checked against messages/en.json,
// and messages/nl.json is kept structurally identical by tests/i18n-parity.test.ts.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en;
  }
}
