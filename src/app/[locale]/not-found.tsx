import { getTranslations } from "next-intl/server";
import { Section } from "@/components/Section";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <Section className="min-h-[60vh]">
      <div className="mx-auto max-w-xl text-center">
        <p className="font-display text-8xl font-semibold text-amber">404</p>
        <h1 className="mt-4 text-4xl">{t("title")}</h1>
        <p className="mt-4 text-lg text-mist">{t("text")}</p>
        <Link href="/" className="btn btn-dark mt-8">
          {t("button")}
        </Link>
      </div>
    </Section>
  );
}
