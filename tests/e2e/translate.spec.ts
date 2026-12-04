import { test, expect } from "@playwright/test";

// Backend mockeado: solo interceptamos los POST de la API; las navegaciones
// GET a las páginas (…/translate, …/dictionary) se dejan pasar.
test.beforeEach(async ({ page }) => {
  await page.route("**/translate", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await route.fulfill({
      json: { translation: "jayasa uta", src: "spa_Latn", tgt: "jqr_Latn", latency_ms: 63 },
    });
  });
  await page.route("**/dictionary", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await route.fulfill({
      json: { results: [{ id: "a-002_a", jqr: "achaka", esp: "viejo", pos: "s" }], total: 1 },
    });
  });
});

test("traduce texto y muestra el resultado y el banner experimental", async ({ page }) => {
  await page.goto("/es/translate");
  await expect(page.getByText("Resultado experimental")).toBeVisible();

  await page.getByPlaceholder("Escribe el texto a traducir…").fill("casa vieja");
  await page.getByRole("button", { name: "Traducir" }).click();

  // El resultado aparece también en "Traducciones recientes": se apunta al panel.
  await expect(page.getByText("jayasa uta").first()).toBeVisible();
  await expect(page.getByText("63 ms")).toBeVisible();
  await expect(page.getByText("Resultado experimental")).toBeVisible();
});

test("comparte un enlace que reproduce la traducción", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/es/translate");

  await page.getByPlaceholder("Escribe el texto a traducir…").fill("casa vieja");
  await page.getByRole("button", { name: "Traducir" }).click();
  await expect(page.getByText("jayasa uta").first()).toBeVisible();

  await page.getByRole("button", { name: "Compartir" }).click();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain("/es/translate?q=casa%20vieja");
  expect(clip).toContain("src=spa_Latn");
  expect(clip).toContain("tgt=jqr_Latn");
});

test("la barra glotalizada inserta caracteres jaqaru en el texto", async ({ page }) => {
  await page.goto("/es/translate");

  const ta = page.getByPlaceholder("Escribe el texto a traducir…");
  await ta.fill("mish");
  await ta.click();
  // Cursor al final y pulsa el botón del apóstrofo.
  await page
    .getByRole("group", { name: "Jaqaru" })
    .getByRole("button", { name: "'", exact: true })
    .click();
  await expect(ta).toHaveValue("mish'");
});

test("cambiar el origen al idioma del destino intercambia la pareja (nunca jqr/jqr)", async ({
  page,
}) => {
  await page.goto("/es/translate");

  const source = page.locator('select[aria-label="Idioma de origen"]');
  const target = page.locator('select[aria-label="Idioma de destino"]');

  // El destino arranca en Jaqaru; elegir Jaqaru como origen debe mover el
  // destino a Español (la pareja se intercambia, no queda jqr/jqr).
  await expect(target).toHaveValue("jqr_Latn");
  await source.selectOption({ label: "Jaqaru" });

  await expect(source).toHaveValue("jqr_Latn");
  await expect(target).toHaveValue("spa_Latn");
  await expect(target.locator("option:checked")).toHaveText("Español");
});

test("muestra alternativas del diccionario para una palabra única", async ({ page }) => {
  await page.goto("/es/translate");

  await page.getByPlaceholder("Escribe el texto a traducir…").fill("achaka");
  await page.getByRole("button", { name: "Traducir" }).click();

  await expect(page.getByRole("heading", { name: "Alternativas del diccionario" })).toBeVisible();
  // Se acota a la sección de alternativas (el historial repite el lema).
  const alternatives = page.locator('section[aria-labelledby="alternatives-title"]');
  await expect(alternatives.getByText("achaka", { exact: true })).toBeVisible();
  await expect(alternatives.getByText("viejo", { exact: false })).toBeVisible();
});

test.describe("responsive 360px", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("el BottomNav es visible y no hay scroll horizontal", async ({ page }) => {
    await page.goto("/es/translate");

    await expect(page.getByRole("navigation", { name: "Navegación principal" })).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(360);
  });
});
