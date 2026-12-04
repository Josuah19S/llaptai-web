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

// Icono de línea acorde a cada vista (stroke = currentColor).
function NavIcon({ name }: { name: (typeof NAV)[number]["key"] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "translate" && (
        <>
          <path d="M4 7h13m0 0-3-3m3 3-3 3" />
          <path d="M20 17H7m0 0 3-3m-3 3 3 3" />
        </>
      )}
      {name === "chat" && (
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      )}
      {name === "dictionary" && (
        <>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </>
      )}
    </svg>
  );
}

// Navegación inferior fija, solo móvil (<md), con manta textil arriba.
// Estilo app nativa: icono + label apilados y activo con pill de fondo.
export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card md:hidden"
    >
      <span className="strip strip--footer block" aria-hidden="true" />
      <div className="flex gap-1 px-2 pt-2 pb-1.5">
        {NAV.map(({ href, key }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 no-underline",
                active ? "bg-muted text-primary" : "text-muted-foreground",
              )}
            >
              <NavIcon name={key} />
              <span className="text-[0.6rem] font-bold uppercase tracking-[0.08em]">
                {t(key)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
