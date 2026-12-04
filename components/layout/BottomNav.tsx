"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// Mismas vistas que el nav de escritorio.
const NAV = [
  { href: "/translate", key: "translate" },
  { href: "/chat", key: "chat" },
  { href: "/dictionary", key: "dictionary" },
] as const;

// Navegación inferior fija, solo móvil (<md), con manta textil arriba.
export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card md:hidden"
    >
      <span className="strip strip--footer block" aria-hidden="true" />
      <div className="flex">
        {NAV.map(({ href, key }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-h-11 flex-1 items-center justify-center px-0 py-3 text-center text-[0.68rem] font-bold uppercase tracking-[0.14em] no-underline",
                active ? "text-primary underline" : "text-muted-foreground",
              )}
            >
              {t(key)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
