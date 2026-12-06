import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LangSwitcher } from "./LangSwitcher";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLinks, type NavItem } from "./NavLinks";

export async function Header() {
  const t = await getTranslations("nav");
  const tc = await getTranslations("common");

  const items: NavItem[] = [
    { href: "/how-it-works", label: t("howItWorks") },
    { href: "/what-we-buy", label: t("whatWeBuy") },
    { href: "/about", label: t("about") },
    { href: "/faq", label: t("faq") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    // NB: no backdrop-filter here – it would become the containing block of the fixed mobile menu.
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper">
      <div className="container-page flex h-16 items-center justify-between gap-4 xl:h-20">
        <Link href="/" aria-label={t("homeLabel")} className="shrink-0">
          {/* Below 360px the full wordmark + language toggle + menu button no longer fit (WCAG reflow at 320px). */}
          <Logo variant="mark" className="h-10 w-10 min-[360px]:hidden" />
          <Logo priority className="hidden h-8 w-auto min-[360px]:block sm:h-9" />
        </Link>

        <nav aria-label={t("main")} className="hidden xl:block">
          <NavLinks
            items={items}
            className="flex items-center gap-8"
            linkClassName="whitespace-nowrap text-[0.95rem] font-semibold"
          />
        </nav>

        <div className="hidden items-center gap-4 xl:flex">
          <LangSwitcher />
          <Link href="/sell" className="btn btn-primary">
            {tc("cta")}
          </Link>
        </div>

        <div className="flex items-center gap-3 xl:hidden">
          <LangSwitcher />
          <MobileNav items={items} />
        </div>
      </div>
    </header>
  );
}
