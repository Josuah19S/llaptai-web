"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { applyTheme, getInitialTheme } from "@/lib/theme";
import { BottomNav } from "./BottomNav";
import { HealthBanner } from "./HealthBanner";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { ThemeToggle } from "./ThemeToggle";

// Vistas del shell, en el orden del mockup (alternativa C).
const NAV = [
  { href: "/translate", key: "translate" },
  { href: "/chat", key: "chat" },
  { href: "/dictionary", key: "dictionary" },
] as const;

// Shell M1: header editorial + banda textil + contenido + pie/BottomNav.
// Client por el estado activo del nav (usePathname); los hijos llegan del server.
export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  // El chat tiene su sidebar de sesiones dentro del main (columna izquierda).
  const isChat = pathname === "/chat";

  useEffect(() => {
    // Cambiar de idioma remonta el layout y React re-aplica el className del
    // <html>, borrando la clase .dark que añadió el script anti-FOUC: el
    // shell re-aplica el tema guardado en cada montaje.
    applyTheme(getInitialTheme());
  }, []);

  return (
    <>
      <header className="mx-auto flex w-full max-w-[760px] items-center gap-3.5 px-5 pt-3.5 pb-3">
        <Link href="/" className="mr-auto text-xl italic leading-none no-underline">
          Llapt<b className="font-bold not-italic text-primary">AI</b>
        </Link>

        {/* Nav de escritorio (solo ≥md); el móvil usa BottomNav. */}
        <nav className="hidden items-center gap-[22px] text-[0.78rem] uppercase tracking-[0.08em] md:flex">
          {NAV.map(({ href, key }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex min-h-11 items-center border-b py-1.5 no-underline transition-colors",
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {t(key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </header>

      {/* Banda textil bajo el header, a todo el ancho. */}
      <div className="strip" aria-hidden="true" />

      <HealthBanner />

      <main
        className={cn(
          // main es el contenedor de scroll de la app (alto de viewport fijo).
          "mx-auto w-full max-w-[760px] flex-1 min-h-0 overflow-y-auto px-5 pt-[18px] pb-[74px] md:pb-10",
          // En chat el main no scrollea ni aporta padding: el sidebar de
          // sesiones y la columna de mensajes gestionan su propio scroll.
          isChat && "flex max-w-none flex-col overflow-hidden px-0 pb-0 md:px-0 md:pb-0",
        )}
      >
        {children}
      </main>

      {/* Pie textil de escritorio (en móvil lo dibuja el BottomNav fijo). */}
      <footer className="hidden md:block mx-auto w-full max-w-[760px]" aria-hidden="true">
        <div className="strip strip--footer" />
      </footer>

      <BottomNav />
    </>
  );
}
