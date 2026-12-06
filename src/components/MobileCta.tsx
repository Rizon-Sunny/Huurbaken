"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { ArrowRightIcon } from "./Icons";

/** Sticky bottom call-to-action on phones/tablets; hidden where it would be redundant. */
export function MobileCta() {
  const pathname = usePathname();
  const t = useTranslations("common");

  if (pathname === "/sell" || pathname === "/thank-you") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur lg:hidden">
      <Link href="/sell" className="btn btn-primary w-full">
        {t("cta")}
        <ArrowRightIcon className="h-5 w-5" />
      </Link>
    </div>
  );
}
