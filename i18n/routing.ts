import { defineRouting } from "next-intl/routing";

// Locales soportados: español (default), inglés y jaqaru (cobertura parcial).
export const routing = defineRouting({
  locales: ["es", "en", "jqr"],
  defaultLocale: "es",
  localePrefix: "always",
});

export const locales = routing.locales;
