import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site";
import { MailIcon, PhoneIcon, PinIcon } from "./Icons";
import { Logo } from "./Logo";

export async function Footer() {
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const year = new Date().getFullYear();

  return (
    <footer className="on-dark bg-navy pb-28 pt-16 text-paper lg:pb-12">
      <div className="container-page">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <Link href="/" aria-label={tn("homeLabel")}>
              <Logo variant="reversed" className="h-9 w-auto" />
            </Link>
            <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-[#C9D3D9]">{t("tagline")}</p>
          </div>

          <nav aria-label={t("explore")}>
            <h2 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-amber">{t("explore")}</h2>
            <ul className="mt-4 space-y-2.5">
              {(
                [
                  ["/sell", tn("sell")],
                  ["/how-it-works", tn("howItWorks")],
                  ["/what-we-buy", tn("whatWeBuy")],
                  ["/about", tn("about")],
                  ["/faq", tn("faq")],
                ] as const
              ).map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-paper/90 hover:text-amber">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("legal")}>
            <h2 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-amber">{t("legal")}</h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/privacy" className="text-paper/90 hover:text-amber">
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link href="/legal-notice" className="text-paper/90 hover:text-amber">
                  {t("legalNotice")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-paper/90 hover:text-amber">
                  {tn("contact")}
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-amber">{t("contactTitle")}</h2>
            <ul className="mt-4 space-y-3 text-[0.95rem] text-paper/90">
              <li className="flex gap-3">
                <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
                <address className="not-italic">
                  {siteConfig.legalName}
                  <br />
                  {siteConfig.address.street}
                  <br />
                  {siteConfig.address.postalCode} {siteConfig.address.city}, {t("country")}
                </address>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
                <a href={siteConfig.phoneHref} className="hover:text-amber">
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <MailIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
                <a href={`mailto:${siteConfig.email}`} className="break-all hover:text-amber">
                  {siteConfig.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm text-[#B9C3C9] md:flex-row md:items-center md:justify-between">
          <p>{t("rights", { year, name: siteConfig.legalName })}</p>
          <p className="max-w-xl md:text-right">{t("fictional")}</p>
        </div>
      </div>
    </footer>
  );
}
