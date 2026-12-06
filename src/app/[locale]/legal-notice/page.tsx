import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AlertIcon } from "@/components/Icons";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/legal-notice">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "legal" });
  return buildMetadata({
    locale: locale as Locale,
    href: "/legal-notice",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function LegalNoticePage({ params }: PageProps<"/[locale]/legal-notice">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("legal");
  const rows = t.raw("rows") as Array<{ label: string; value: string }>;

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <Section>
        <div className="prose-legal mx-auto max-w-3xl">
          <div className="flex items-start gap-3 rounded-xl border border-amber bg-amber/15 p-4 text-navy">
            <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="!mt-0 font-semibold">{t("demo")}</p>
          </div>

          <dl className="mt-8 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
            {rows.map((r) => (
              <div key={r.label} className="grid gap-1 p-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                <dt className="font-bold text-navy">{r.label}</dt>
                <dd className="whitespace-pre-line">{r.value}</dd>
              </div>
            ))}
          </dl>

          <h2>{t("disclaimerTitle")}</h2>
          <p>{t("disclaimer")}</p>
        </div>
      </Section>
    </>
  );
}
