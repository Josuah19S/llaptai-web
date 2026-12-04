"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { BottomNav } from "./BottomNav";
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
  // El chat tiene sidebar fijo a la izquierda en desktop: header/contenido se
  // desplazan 240px solo en esta vista (fiel al mockup).
  const isChat = pathname === "/chat";

  return (
    <>
      <header
        className={cn(
          "mx-auto flex w-full max-w-[760px] items-center gap-3.5 px-5 pt-3.5 pb-3",
          isChat && "md:ml-60 md:w-auto md:max-w-none md:px-7",
        )}
      >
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

      <main
        className={cn(
          // main es el contenedor de scroll de la app (alto de viewport fijo).
          "mx-auto w-full max-w-[760px] flex-1 min-h-0 overflow-y-auto px-5 pt-[18px] pb-[74px] md:pb-10",
          // mx-auto desactiva el stretch de flexbox y tailwind-merge descarta
          // ml-60 si se usa mx-0: se anula SOLO el margen derecho en desktop
          // para que el main (y el composer) ocupen todo el ancho tras el sidebar.
          isChat && "flex max-w-none flex-col md:ml-60 md:mr-0 md:w-auto md:px-7",
        )}
      >
        {children}
      </main>

      {/* Pie textil de escritorio (en móvil lo dibuja el BottomNav fijo). */}
      <footer
        className={cn(
          "hidden md:block mx-auto w-full max-w-[760px]",
          isChat && "md:ml-60 md:w-auto md:max-w-none",
        )}
        aria-hidden="true"
      >
        <div className="strip strip--footer" />
      </footer>

      <BottomNav />
    </>
  );
}
