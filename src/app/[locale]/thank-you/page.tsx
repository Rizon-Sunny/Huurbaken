import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CheckIcon } from "@/components/Icons";
import { Section } from "@/components/Section";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/thank-you">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "thanks" });
  return {
    ...buildMetadata({
      locale: locale as Locale,
      href: "/thank-you",
      title: t("metaTitle"),
      description: t("text"),
    }),
    robots: { index: false, follow: false }, // conversion page: keep out of search results
  };
}

export default async function ThankYouPage({ params }: PageProps<"/[locale]/thank-you">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("thanks");
  const steps = t.raw("steps") as Array<{ title: string; text: string }>;

  return (
    <Section className="min-h-[70vh]">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success text-white">
          <CheckIcon className="h-10 w-10" strokeWidth={2.5} />
        </span>
        <p className="eyebrow mt-8">{t("eyebrow")}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{t("title")}</h1>
        <p className="mt-5 text-lg text-mist sm:text-xl">{t("text")}</p>
      </div>

      <div className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl sm:text-3xl">{t("stepsTitle")}</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="card p-6">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-display text-lg font-semibold text-amber"
              >
                {i + 1}
              </span>
              <h3 className="mt-4 text-xl">{s.title}</h3>
              <p className="mt-2 text-[0.95rem] text-mist">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 text-center">
          <Link href="/" className="btn btn-dark">
            {t("back")}
          </Link>
          <p className="mt-6 text-sm text-mist">{t("fictional")}</p>
        </div>
      </div>
    </Section>
  );
}
