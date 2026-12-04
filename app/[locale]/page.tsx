import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

// La home solo redirige; que no participe en la validación `instant` de Cache
// Components (evita el ruido de NEXT_REDIRECT durante el prerender).
export const instant = false;

// La home del locale redirige a la vista Traductor (vista principal).
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  redirect({ href: "/translate", locale });
}
