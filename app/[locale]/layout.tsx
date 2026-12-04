import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { InlineScript } from "@/components/system/InlineScript";
import { routing } from "@/i18n/routing";
import { themeInitScript } from "@/lib/theme";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Metadata localizada (claves app.title / app.description por locale).
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "app" });
  return { title: t("title"), description: t("description") };
}

// Prerenderiza las tres locales en build.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // Habilita el render estático con el locale de la URL.
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      // El script anti-FOUC cambia la clase `.dark` antes de hidratar; se suprime
      // el warning de mismatch SOLO en los atributos de <html> (es esperado).
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* Alto de viewport fijo: el scroll vive en <main> para que el chat pueda
          llenar el alto y su historial haga scroll interno. */}
      <body className="flex h-dvh flex-col overflow-hidden">
        {/* Anti-FOUC: InlineScript aplica el tema antes del paint sin el warning
            de React (ver components/system/InlineScript.tsx). */}
        <InlineScript html={themeInitScript} />
        <NextIntlClientProvider>
          <AppShell>{children}</AppShell>
        </NextIntlClientProvider>
        {/* Vercel Web Analytics (se activa al desplegar en Vercel). */}
        <Analytics />
      </body>
    </html>
  );
}
