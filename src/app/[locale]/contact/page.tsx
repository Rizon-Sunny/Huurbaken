import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MailIcon, PhoneIcon, PinIcon } from "@/components/Icons";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "contact" });
  return buildMetadata({
    locale: locale as Locale,
    href: "/contact",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("contact");
  const tf = await getTranslations("footer");
  const hours = t.raw("hours") as Array<{ day: string; time: string }>;

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <Section>
        <ul className="grid gap-6 md:grid-cols-3">
          <li className="card p-7">
            <PhoneIcon className="h-8 w-8 text-brick" />
            <h2 className="mt-4 text-2xl">{t("phoneTitle")}</h2>
            <p className="mt-2 text-mist">{t("phoneText")}</p>
            <a href={siteConfig.phoneHref} className="mt-4 inline-block text-lg font-bold text-navy underline decoration-amber decoration-2">
              {siteConfig.phone}
            </a>
          </li>
          <li className="card p-7">
            <MailIcon className="h-8 w-8 text-brick" />
            <h2 className="mt-4 text-2xl">{t("emailTitle")}</h2>
            <p className="mt-2 text-mist">{t("emailText")}</p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="mt-4 inline-block break-all text-lg font-bold text-navy underline decoration-amber decoration-2"
            >
              {siteConfig.email}
            </a>
          </li>
          <li className="card p-7">
            <PinIcon className="h-8 w-8 text-brick" />
            <h2 className="mt-4 text-2xl">{t("visitTitle")}</h2>
            <p className="mt-2 text-mist">{t("visitText")}</p>
            <address className="mt-4 text-lg not-italic text-navy">
              {siteConfig.legalName}
              <br />
              {siteConfig.address.street}
              <br />
              {siteConfig.address.postalCode} {siteConfig.address.city}, {tf("country")}
            </address>
          </li>
        </ul>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="card p-7 sm:p-8">
            <h2 className="text-2xl">{t("hoursTitle")}</h2>
            <dl className="mt-5 divide-y divide-line">
              {hours.map((h) => (
                <div key={h.day} className="flex justify-between gap-4 py-3">
                  <dt className="font-semibold text-navy">{h.day}</dt>
                  <dd className="text-mist">{h.time}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-mist">{t("timezone")}</p>
          </div>
          <div className="on-dark flex flex-col justify-center rounded-[var(--radius-card)] bg-navy p-8 text-paper sm:p-10">
            <h2 className="text-2xl text-paper sm:text-3xl">{t("formTitle")}</h2>
            <p className="mt-3 text-lg text-[#C9D3D9]">{t("formText")}</p>
            <Link href="/sell" className="btn btn-primary mt-6 self-start">
              {t("formButton")}
            </Link>
          </div>
        </div>
        <p className="mt-8 text-sm text-mist">{t("note")}</p>
      </Section>
    </>
  );
}
