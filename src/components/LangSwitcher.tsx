"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** NL | EN toggle. Keeps the visitor on the same page (resolves the localized slug). */
export function LangSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("nav");

  return (
    <nav aria-label={t("language")} className={className}>
      <ul className="flex items-center gap-1 rounded-full border border-line bg-white p-1 text-sm font-bold">
        {routing.locales.map((l) => {
          const active = l === locale;
          return (
            <li key={l}>
              <Link
                href={pathname}
                locale={l}
                lang={l}
                hrefLang={l}
                // WCAG 2.5.3 (label in name): the accessible name must start with the visible text.
                aria-label={`${l.toUpperCase()} – ${t(`languages.${l}`)}`}
                aria-current={active ? "true" : undefined}
                className={`flex h-9 min-w-11 items-center justify-center rounded-full px-3 no-underline transition-colors ${
                  active ? "bg-navy text-paper" : "text-navy hover:bg-paper-deep"
                }`}
              >
                {l.toUpperCase()}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
