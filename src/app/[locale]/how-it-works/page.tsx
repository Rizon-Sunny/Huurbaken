import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CtaBand } from "@/components/CtaBand";
import { CheckIcon } from "@/components/Icons";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/how-it-works">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "howItWorks" });
  return buildMetadata({
    locale: locale as Locale,
    href: "/how-it-works",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function HowItWorksPage({ params }: PageProps<"/[locale]/how-it-works">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("howItWorks");

  const steps = t.raw("steps") as Array<{ title: string; time: string; text: string }>;
  const promises = t.raw("promises") as string[];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <Section>
        <ol className="relative mx-auto max-w-3xl space-y-10 before:absolute before:bottom-4 before:left-[1.4rem] before:top-4 before:w-0.5 before:bg-line sm:space-y-12">
          {steps.map((s, i) => (
            <li key={s.title} className="reveal relative flex gap-6 sm:gap-8">
              <span
                aria-hidden="true"
                className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy font-display text-xl font-semibold text-amber ring-8 ring-paper"
              >
                {i + 1}
              </span>
              <div className="pt-1">
                <p className="eyebrow">{s.time}</p>
                <h2 className="mt-1 text-2xl sm:text-3xl">{s.title}</h2>
                <p className="mt-3 text-lg text-mist">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="navy" labelledBy="promises-title">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <h2 id="promises-title" className="text-3xl text-paper sm:text-4xl">
            {t("promisesTitle")}
          </h2>
          <ul className="space-y-4">
            {promises.map((p) => (
              <li key={p} className="flex gap-4 text-lg">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber text-navy">
                  <CheckIcon className="h-4 w-4" strokeWidth={2.5} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <div className="bg-paper py-8">
        <p className="container-page text-sm text-mist">{t("note")}</p>
      </div>

      <CtaBand />
    </>
  );
}
