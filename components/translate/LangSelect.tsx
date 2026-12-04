"use client";

import { useTranslations } from "next-intl";

// Únicos idiomas que soporta el modelo (contrato de la API).
export type Lang = "spa_Latn" | "jqr_Latn";

// Select nativo: en móvil abre el picker del sistema y su font-size 16px evita
// el zoom automático de iOS.
export function LangSelect({
  value,
  onChange,
  label,
}: {
  value: Lang;
  onChange: (value: Lang) => void;
  label: string;
}) {
  const t = useTranslations("translate");

  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as Lang)}
      className="min-h-11 min-w-0 flex-1 rounded-[3px] border border-border bg-card px-2.5 py-1.5 text-base uppercase tracking-[0.08em]"
    >
      <option value="spa_Latn">{t("languages.es")}</option>
      <option value="jqr_Latn">{t("languages.jqr")}</option>
    </select>
  );
}
