import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CtaBand } from "@/components/CtaBand";
import { FaqList, type FaqItem } from "@/components/FaqList";
import { HeroIllustration } from "@/components/HeroIllustration";
import {
  ArrowRightIcon,
  BlocksIcon,
  BuildingIcon,
  CheckIcon,
  ClockIcon,
  CoinsIcon,
  HomeIcon,
  KeyIcon,
  QuoteIcon,
  ShieldIcon,
  StorefrontIcon,
} from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { QuickStart } from "@/components/QuickStart";
import { Section, SectionHeading } from "@/components/Section";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { PROPERTY_TYPES } from "@/lib/lead-schema";
import { buildMetadata, localizedUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "meta" });
  return buildMetadata({
    locale: locale as Locale,
    href: "/",
    title: t("defaultTitle"),
    description: t("description"),
    absoluteTitle: true,
  });
}

const BENEFIT_ICONS = [KeyIcon, CoinsIcon, ClockIcon, ShieldIcon];
const BUY_ICONS = [HomeIcon, BuildingIcon, BlocksIcon, StorefrontIcon];

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations("home");
  const tf = await getTranslations("form");
  const tfaq = await getTranslations("faq");
  const tm = await getTranslations("meta");

  const bullets = t.raw("hero.bullets") as string[];
  const stats = t.raw("trust.items") as Array<{ value: string; label: string }>;
  const steps = t.raw("steps.items") as Array<{ title: string; text: string }>;
  const benefits = t.raw("benefits.items") as Array<{ title: string; text: string }>;
  const buy = t.raw("buy.items") as Array<{ title: string; text: string }>;
  const stories = t.raw("stories.items") as Array<{ quote: string; name: string; place: string }>;
  const faqItems = (tfaq.raw("items") as FaqItem[]).slice(0, 4);

  const typeOptions = PROPERTY_TYPES.map((v) => ({ value: v, label: tf(`options.propertyType.${v}`) }));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: siteConfig.legalName,
          url: localizedUrl(locale as Locale, "/"),
          logo: `${siteConfig.url}/icon-512.png`,
          description: tm("description"),
          email: siteConfig.email,
          telephone: siteConfig.phone,
          address: {
            "@type": "PostalAddress",
            streetAddress: siteConfig.address.street,
            postalCode: siteConfig.address.postalCode,
            addressLocality: siteConfig.address.city,
            addressCountry: "DE",
          },
        }}
      />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-paper">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-amber/25 blur-3xl"
        />
        <HeroIllustration className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-52 w-full sm:h-72" />

        <div className="container-page grid gap-12 pb-48 pt-12 sm:pb-56 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:pb-64 lg:pt-20">
          <div>
            <p className="eyebrow mb-5">{t("hero.eyebrow")}</p>
            <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.25rem]">{t("hero.title")}</h1>
            <p className="mt-6 max-w-xl text-lg text-slate/90 sm:text-xl">{t("hero.text")}</p>
            <ul className="mt-8 space-y-3">
              {bullets.map((b) => (
                <li key={b} className="flex items-center gap-3 font-semibold text-navy">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber text-navy">
                    <CheckIcon className="h-4 w-4" strokeWidth={2.5} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <QuickStart
            options={typeOptions}
            labels={{
              title: t("quick.title"),
              subtitle: t("quick.subtitle"),
              typeLabel: t("quick.typeLabel"),
              typePlaceholder: t("quick.typePlaceholder"),
              postalLabel: t("quick.postalLabel"),
              postalPlaceholder: t("quick.postalPlaceholder"),
              submit: t("quick.submit"),
              note: t("quick.note"),
            }}
          />
        </div>
      </section>

      {/* Trust strip */}
      <section className="on-dark bg-navy py-10 text-paper" aria-label={t("trust.note")}>
        <div className="container-page">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
            {stats.map((s) => (
              <li key={s.label} className="text-center lg:text-left">
                <p className="font-display text-4xl font-semibold text-amber sm:text-5xl">{s.value}</p>
                <p className="mt-1 text-[0.95rem] text-[#C9D3D9]">{s.label}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-xs text-[#B9C3C9] lg:text-left">{t("trust.note")}</p>
        </div>
      </section>

      {/* Steps */}
      <Section labelledBy="steps-title">
        <SectionHeading eyebrow={t("steps.eyebrow")} title={t("steps.title")} intro={t("steps.intro")} id="steps-title" />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="card reveal relative p-7 pt-9">
              <span
                aria-hidden="true"
                className="absolute -top-5 left-7 flex h-11 w-11 items-center justify-center rounded-full bg-navy font-display text-xl font-semibold text-amber shadow-[var(--shadow-card)]"
              >
                {i + 1}
              </span>
              <h3 className="text-2xl">{s.title}</h3>
              <p className="mt-3 text-mist">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <Link href="/how-it-works" className="inline-flex items-center gap-2 font-bold text-navy underline decoration-amber decoration-2">
            {t("steps.cta")}
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </div>
      </Section>

      {/* Benefits */}
      <Section tone="deep" labelledBy="benefits-title">
        <SectionHeading eyebrow={t("benefits.eyebrow")} title={t("benefits.title")} id="benefits-title" />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {benefits.map((b, i) => {
            const Icon = BENEFIT_ICONS[i];
            return (
              <li key={b.title} className="reveal flex gap-5 rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-amber">
                  <Icon className="h-7 w-7" />
                </span>
                <div>
                  <h3 className="text-xl sm:text-2xl">{b.title}</h3>
                  <p className="mt-2 text-mist">{b.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* What we buy */}
      <Section tone="white" labelledBy="buy-title">
        <SectionHeading eyebrow={t("buy.eyebrow")} title={t("buy.title")} intro={t("buy.intro")} id="buy-title" />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {buy.map((b, i) => {
            const Icon = BUY_ICONS[i];
            return (
              <li key={b.title} className="reveal rounded-[var(--radius-card)] border border-line bg-paper p-6">
                <Icon className="h-9 w-9 text-brick" />
                <h3 className="mt-4 text-xl">{b.title}</h3>
                <p className="mt-2 text-[0.95rem] text-mist">{b.text}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-10">
          <Link href="/what-we-buy" className="inline-flex items-center gap-2 font-bold text-navy underline decoration-amber decoration-2">
            {t("buy.link")}
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </div>
      </Section>

      {/* Stories */}
      <Section labelledBy="stories-title">
        <SectionHeading eyebrow={t("stories.eyebrow")} title={t("stories.title")} id="stories-title" />
        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {stories.map((s) => (
            <li key={s.name} className="reveal">
              <figure className="card flex h-full flex-col p-7">
                <QuoteIcon className="h-8 w-8 text-amber" />
                <blockquote className="mt-4 flex-1 text-lg leading-relaxed text-navy">{s.quote}</blockquote>
                <figcaption className="mt-6 border-t border-line pt-4 text-sm">
                  <span className="font-bold text-navy">{s.name}</span>
                  <span className="text-mist"> · {s.place}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-mist">{t("stories.note")}</p>
      </Section>

      {/* FAQ preview */}
      <Section tone="deep" labelledBy="faq-title">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow={t("faq.eyebrow")} title={t("faq.title")} id="faq-title" />
            <Link href="/faq" className="mt-8 inline-flex items-center gap-2 font-bold text-navy underline decoration-amber decoration-2">
              {t("faq.link")}
              <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </div>
          <FaqList items={faqItems} />
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
