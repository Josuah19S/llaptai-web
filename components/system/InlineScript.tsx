"use client";

// Inyecta un script inline sin el warning de React ("script tag while rendering").
// Patrón oficial de Next 16: en el servidor el type es ejecutable (corre durante
// el parseo del HTML, antes del paint) y en el cliente es text/plain (ignorado),
// con suppressHydrationWarning para el mismatch de type.
// https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
