"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

// Selector compacto de idioma; cambia el locale conservando la ruta actual.
export function LocaleSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations("locale");
  const pathname = usePathname();
  const router = useRouter();

  return (
    <select
      aria-label={t("label")}
      value={locale}
      onChange={(event) => {
        // Conserva los query params (p. ej. ?q= del traductor) al cambiar de idioma.
        router.replace(`${pathname}${window.location.search}`, { locale: event.target.value });
      }}
      className={cn(
        "min-h-11 rounded-full border border-border bg-transparent px-3 text-base text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
    >
      {routing.locales.map((code) => (
        <option key={code} value={code} className="bg-card text-foreground">
          {t(code)}
        </option>
      ))}
    </select>
  );
}
