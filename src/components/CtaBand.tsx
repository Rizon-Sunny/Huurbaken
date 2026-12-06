import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site";
import { ArrowRightIcon, PhoneIcon } from "./Icons";

/** The same closing call-to-action at the end of every marketing page. */
export async function CtaBand() {
  const t = await getTranslations("ctaBand");

  return (
    <section className="on-dark relative overflow-hidden bg-navy py-16 text-paper sm:py-20" aria-labelledby="cta-band-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-amber/20 blur-3xl"
      />
      <div className="container-page relative text-center">
        <h2 id="cta-band-title" className="mx-auto max-w-2xl text-3xl text-paper sm:text-4xl lg:text-5xl">
          {t("title")}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-[#C9D3D9]">{t("text")}</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/sell" className="btn btn-primary w-full sm:w-auto">
            {t("button")}
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
          <a href={siteConfig.phoneHref} className="btn btn-ghost w-full sm:w-auto">
            <PhoneIcon className="h-5 w-5" />
            {t("call", { phone: siteConfig.phone })}
          </a>
        </div>
      </div>
    </section>
  );
}
