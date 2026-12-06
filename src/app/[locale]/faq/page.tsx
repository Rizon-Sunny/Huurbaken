import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CtaBand } from "@/components/CtaBand";
import { FaqList, type FaqItem } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "faq" });
  return buildMetadata({
    locale: locale as Locale,
    href: "/faq",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("faq");
  const items = t.raw("items") as FaqItem[];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: locale,
          mainEntity: items.map((i) => ({
            "@type": "Question",
            name: i.q,
            acceptedAnswer: { "@type": "Answer", text: i.a },
          })),
        }}
      />
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <Section>
        <div className="mx-auto max-w-3xl">
          <FaqList items={items} />
          <p className="mt-6 text-sm text-mist">{t("note")}</p>

          <div className="mt-12 rounded-[var(--radius-card)] bg-navy p-8 text-center text-paper on-dark">
            <h2 className="text-2xl text-paper sm:text-3xl">{t("stillTitle")}</h2>
            <p className="mx-auto mt-3 max-w-md text-[#C9D3D9]">{t("stillText")}</p>
            <Link href="/contact" className="btn btn-primary mt-6">
              {t("stillButton")}
            </Link>
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
