import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/dictionary", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const body = route.request().postDataJSON() as { query?: string } | null;
    if (body?.query === "achka") {
      await route.fulfill({
        json: {
          results: [
            { id: "a-001", jqr: "achka", esp: "nuevo", pos: "adj" },
            { id: "a-002", jqr: "qala", esp: "piedra", pos: "s" },
          ],
          total: 2,
        },
      });
    } else {
      await route.fulfill({ json: { results: [], total: 0 } });
    }
  });
});

test("el botón limpiar vacía el input y desaparece", async ({ page }) => {
  await page.goto("/es/dictionary");

  const input = page.getByPlaceholder("Buscar lema…");
  await input.fill("achka");

  const clear = page.getByRole("button", { name: "Limpiar" });
  await expect(clear).toBeVisible();
  await clear.click();

  await expect(input).toHaveValue("");
  await expect(clear).toHaveCount(0);
});

test("busca lemas, renderiza una tarjeta por lema y muestra el estado vacío", async ({ page }) => {
  await page.goto("/es/dictionary");

  await page.getByPlaceholder("Buscar lema…").fill("achka");
  await page.getByRole("button", { name: "Buscar" }).click();

  await expect(page.getByText("achka", { exact: true })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(2);

  // Otra búsqueda sin resultados → estado vacío.
  await page.getByPlaceholder("Buscar lema…").fill("zzz");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByText("Sin resultados para «zzz»")).toBeVisible();
});
