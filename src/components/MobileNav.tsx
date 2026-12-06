"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CloseIcon, MenuIcon } from "./Icons";
import { LangSwitcher } from "./LangSwitcher";
import { NavLinks, type NavItem } from "./NavLinks";

/** Accessible disclosure menu for < lg screens. Esc closes, focus moves into / back out of the panel. */
export function MobileNav({ items }: { items: NavItem[] }) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = buttonRef.current;
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      previouslyFocused?.focus();
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
        <span className="sr-only">{open ? t("closeMenu") : t("openMenu")}</span>
      </button>

      {open && (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-paper px-6 pb-10 pt-6"
        >
          <nav aria-label={t("main")}>
            <NavLinks
              items={items}
              onNavigate={() => setOpen(false)}
              className="flex flex-col"
              linkClassName="block border-b border-line py-4 font-display text-2xl font-semibold"
            />
          </nav>
          <div className="mt-8 flex flex-col gap-5">
            <Link href="/sell" onClick={() => setOpen(false)} className="btn btn-primary w-full">
              {tc("cta")}
            </Link>
            <LangSwitcher className="self-start" />
          </div>
        </div>
      )}
    </div>
  );
}
