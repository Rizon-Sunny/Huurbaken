import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CtaBand } from "@/components/CtaBand";
import { BlocksIcon, BuildingIcon, CheckIcon, HomeIcon, StorefrontIcon } from "@/components/Icons";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHeading } from "@/components/Section";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/what-we-buy">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "whatWeBuy" });
  return buildMetadata({
    locale: locale as Locale,
    href: "/what-we-buy",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

const ICONS = [HomeIcon, BuildingIcon, BlocksIcon, StorefrontIcon];

export default async function WhatWeBuyPage({ params }: PageProps<"/[locale]/what-we-buy">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("whatWeBuy");

  const types = t.raw("types") as Array<{ title: string; text: string; points: string[] }>;
  const criteria = t.raw("criteria") as string[];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <Section>
        <ul className="grid gap-6 md:grid-cols-2">
          {types.map((type, i) => {
            const Icon = ICONS[i];
            return (
              <li key={type.title} className="card reveal p-7 sm:p-8">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-amber">
                  <Icon className="h-7 w-7" />
                </span>
                <h2 className="mt-5 text-2xl sm:text-3xl">{type.title}</h2>
                <p className="mt-2 text-mist">{type.text}</p>
                <ul className="mt-5 space-y-2">
                  {type.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-[0.95rem] font-semibold text-navy">
                      <CheckIcon className="h-5 w-5 shrink-0 text-success" strokeWidth={2.5} />
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section tone="deep">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading title={t("criteriaTitle")} />
            <ul className="mt-8 space-y-3">
              {criteria.map((c) => (
                <li key={c} className="flex items-center gap-3 text-lg">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber" aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-card)] sm:p-9">
            <h2 className="text-2xl sm:text-3xl">{t("notTitle")}</h2>
            <p className="mt-4 text-lg text-mist">{t("notText")}</p>
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
