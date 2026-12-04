"use client";

import { useTranslations } from "next-intl";
import { toggleTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

// Botón discreto (pill con borde fino) que alterna claro/oscuro, touch target ≥44px.
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("theme");
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={t("toggle")}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border px-2.5 text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
    >
      <span aria-hidden="true">◐</span>
    </button>
  );
}
