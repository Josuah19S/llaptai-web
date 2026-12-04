import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { TranslatorPanel } from "@/components/translate/TranslatorPanel";

// Prerenderiza las tres locales en build.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function TranslatePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <section>
      <p className="m-0 text-[0.68rem] font-bold uppercase tracking-[0.22em] text-accent">
        {t("translate.overline")}
      </p>
      <h1 className="mt-0.5 mb-4 text-[1.35rem] font-semibold leading-tight tracking-tight">
        {t("nav.translate")}
      </h1>
      <Suspense fallback={<div className="h-40" />}>
        <TranslatorPanel />
      </Suspense>
    </section>
  );
}
