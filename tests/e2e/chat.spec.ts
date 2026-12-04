import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/models", async (route) => {
    await route.fulfill({ json: { models: ["glm-5.3"], default: "glm-5.3" } });
  });
  // La página /es/chat también termina en /chat: solo mockeamos el POST.
  await page.route("**/chat", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await route.fulfill({
      json: { reply: "Hola", model: "glm-5.3", latency_ms: 100 },
    });
  });
});

test("envía un mensaje, recibe respuesta y la sesión persiste al recargar", async ({ page }) => {
  await page.goto("/es/chat");

  await page.getByPlaceholder("Escribe un mensaje…").fill("Hola bot");
  await page.getByRole("button", { name: "Enviar" }).click();

  // Respuesta del asistente.
  await expect(page.getByText("Hola", { exact: true })).toBeVisible();

  // Recarga: la sesión vive en localStorage y debe persistir.
  await page.reload();
  await expect(page.getByRole("paragraph").filter({ hasText: "Hola bot" })).toBeVisible();
  await expect(page.getByText("Hola", { exact: true })).toBeVisible();
});
