import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ChatWindow } from "@/components/chat/ChatWindow";

// Prerenderiza las tres locales en build.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function ChatPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <p className="m-0 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-accent">
        {t("chat.overline")}
      </p>
      <h1 className="mt-0.5 mb-3 text-[1.15rem] font-semibold leading-tight tracking-tight">
        {t("nav.chat")}
      </h1>
      <ChatWindow />
    </section>
  );
}
