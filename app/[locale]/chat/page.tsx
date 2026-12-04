import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ChatWindow } from "@/components/chat/ChatWindow";

// Prerenderiza las tres locales en build.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Sin cabecera propia: el header del shell ya identifica la vista (el historial
// de mensajes es el protagonista).
export default async function ChatPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <ChatWindow />
    </section>
  );
}
