import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { DictionaryPanel } from "@/components/dictionary/DictionaryPanel";

// Prerenderiza las tres locales en build.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function DictionaryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <section>
      <p className="m-0 text-[0.68rem] font-bold uppercase tracking-[0.22em] text-accent">
        {t("dictionary.overline")}
      </p>
      <h1 className="mt-0.5 mb-4 text-[1.35rem] font-semibold leading-tight tracking-tight">
        {t("nav.dictionary")}
      </h1>
      <DictionaryPanel />
    </section>
  );
}
