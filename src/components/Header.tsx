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
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" aria-label={t("homeLabel")} className="shrink-0">
          <Logo priority className="h-8 w-auto sm:h-9" />
        </Link>

        <nav aria-label={t("main")} className="hidden lg:block">
          <NavLinks
            items={items}
            className="flex items-center gap-6 xl:gap-8"
            linkClassName="whitespace-nowrap text-[0.95rem] font-semibold"
          />
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <LangSwitcher />
          <Link href="/sell" className="btn btn-primary">
            {tc("cta")}
          </Link>
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <LangSwitcher />
          <MobileNav items={items} />
        </div>
      </div>
    </header>
  );
}
