import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CtaBand } from "@/components/CtaBand";
import { HeartIcon } from "@/components/Icons";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHeading } from "@/components/Section";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "about" });
  return buildMetadata({
    locale: locale as Locale,
    href: "/about",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("about");

  const story = t.raw("story") as string[];
  const facts = t.raw("facts") as Array<{ value: string; label: string }>;
  const values = t.raw("values") as Array<{ title: string; text: string }>;

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <Section labelledBy="story-title">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 id="story-title" className="text-3xl sm:text-4xl">
              {t("storyTitle")}
            </h2>
            <div className="mt-6 space-y-5 text-lg text-slate/90">
              {story.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] bg-navy p-8 text-paper on-dark">
            <h2 className="text-2xl text-paper">{t("factsTitle")}</h2>
            <dl className="mt-6 grid grid-cols-2 gap-6">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="sr-only">{f.label}</dt>
                  <dd>
                    <span className="block font-display text-4xl font-semibold text-amber">{f.value}</span>
                    <span className="mt-1 block text-sm text-[#C9D3D9]">{f.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section tone="deep" labelledBy="values-title">
        <SectionHeading title={t("valuesTitle")} id="values-title" />
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <li key={v.title} className="card reveal p-7">
              <HeartIcon className="h-8 w-8 text-brick" />
              <h3 className="mt-4 text-2xl">{v.title}</h3>
              <p className="mt-3 text-mist">{v.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-mist">{t("note")}</p>
      </Section>

      <CtaBand />
    </>
  );
}
