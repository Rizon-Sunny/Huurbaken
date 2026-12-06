import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PhoneIcon } from "@/components/Icons";
import { LeadForm } from "@/components/LeadForm";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/sell">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "sell" });
  return buildMetadata({
    locale: locale as Locale,
    href: "/sell",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function SellPage({ params }: PageProps<"/[locale]/sell">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("sell");
  const points = t.raw("aside.points") as string[];

  return (
    <>
      <section className="bg-paper-deep pb-24 pt-12 sm:pt-16">
        <div className="container-page">
          <p className="eyebrow mb-4">{t("eyebrow")}</p>
          <h1 className="max-w-3xl text-4xl sm:text-5xl">{t("title")}</h1>
          <p className="mt-5 max-w-2xl text-lg text-mist sm:text-xl">{t("intro")}</p>
        </div>
      </section>

      <section className="bg-paper pb-20">
        <div className="container-page -mt-14 grid items-start gap-8 lg:grid-cols-[1.45fr_0.55fr]">
          <Suspense fallback={<div className="card h-[32rem] animate-pulse" aria-hidden="true" />}>
            <LeadForm />
          </Suspense>

          <aside className="space-y-6 lg:sticky lg:top-28">
            <div className="card p-6">
              <h2 className="text-xl">{t("aside.title")}</h2>
              <ol className="mt-5 space-y-4">
                {points.map((p, i) => (
                  <li key={p} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy font-display font-semibold text-amber"
                    >
                      {i + 1}
                    </span>
                    <span className="pt-0.5 text-[0.95rem]">{p}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-[var(--radius-card)] bg-navy p-6 text-paper">
              <h2 className="text-xl text-paper">{t("aside.helpTitle")}</h2>
              <p className="mt-3 text-[0.95rem] text-[#C9D3D9]">{t("aside.helpText", { phone: siteConfig.phone })}</p>
              <a href={siteConfig.phoneHref} className="btn btn-primary mt-5 w-full">
                <PhoneIcon className="h-5 w-5" />
                {siteConfig.phone}
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
