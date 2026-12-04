import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Mockea todos los endpoints para que las vistas rendericen sin red externa.
async function mockApi(page: Page) {
  await page.route("**/models", (route) =>
    route.fulfill({ json: { models: ["glm-5.3"], default: "glm-5.3" } }),
  );
  await page.route("**/chat", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({ json: { reply: "Hola", model: "glm-5.3", latency_ms: 100 } })
      : route.continue(),
  );
  await page.route("**/translate", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({
          json: { translation: "jayasa uta", src: "spa_Latn", tgt: "jqr_Latn", latency_ms: 63 },
        })
      : route.continue(),
  );
  await page.route("**/dictionary", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({ json: { results: [], total: 0 } })
      : route.continue(),
  );
}

// Regla del proyecto: bloquear solo violaciones críticas (WCAG AA).
const VIEWS = ["/es/translate", "/es/chat", "/es/dictionary"] as const;
const THEMES = ["light", "dark"] as const;

for (const theme of THEMES) {
  for (const path of VIEWS) {
    // Se preserva el nombre original de los tests en light; el dark se sufija.
    const suffix = theme === "dark" ? " (dark)" : "";
    test(`sin violaciones críticas de accesibilidad en ${path}${suffix}`, async ({ page }) => {
      await mockApi(page);
      // El script anti-FOUC del layout lee localStorage antes del paint.
      if (theme === "dark") {
        await page.addInitScript(() => localStorage.setItem("llaptai-theme", "dark"));
      }
      await page.goto(path);
      // El chat ya no tiene <h1> propio (header del shell): se espera al main.
      await page.locator("main").waitFor();

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const critical = results.violations.filter((v) => v.impact === "critical");
      expect(critical, JSON.stringify(critical, null, 2)).toEqual([]);
    });
  }
}
