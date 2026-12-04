import type { AbstractIntlMessages } from "next-intl";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import esMessages from "../lib/i18n/messages/es.json";
import { routing } from "./routing";

// Fusiona mensajes: las claves de `override` pisan a las de `base`.
function mergeMessages(
  base: AbstractIntlMessages,
  override: AbstractIntlMessages,
): AbstractIntlMessages {
  const merged: AbstractIntlMessages = { ...base };
  for (const key of Object.keys(override)) {
    const current = merged[key];
    const next = override[key];
    merged[key] =
      typeof current === "object" && typeof next === "object"
        ? mergeMessages(current, next)
        : next;
  }
  return merged;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  // Valida el locale contra los soportados; si no, usa el default.
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const messages = (await import(`../lib/i18n/messages/${locale}.json`)).default;

  return {
    locale,
    // El jaqaru es cobertura parcial: sus claves caen al fallback español.
    messages: locale === routing.defaultLocale ? messages : mergeMessages(esMessages, messages),
  };
});
