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

test("clickear el li de una sesión inactiva la activa", async ({ page }) => {
  // Siembra dos sesiones antes de cargar la app.
  await page.addInitScript(() => {
    const sessions = [
      { id: "s1", title: "Primera", model: "glm-5.3", createdAt: 1, updatedAt: 1, messages: [] },
      { id: "s2", title: "Segunda", model: "glm-5.3", createdAt: 2, updatedAt: 2, messages: [] },
    ];
    localStorage.setItem("sessions:v1", JSON.stringify({ version: 1, sessions }));
  });
  await page.goto("/es/chat");

  // Al cargar queda activa la primera sesión.
  const first = page.locator("li", { hasText: "Primera" });
  const second = page.locator("li", { hasText: "Segunda" });
  await expect(first).toHaveAttribute("aria-current", "true");

  // Clic en la fila inactiva: pasa a ser la activa (destacada).
  await second.click();
  await expect(second).toHaveAttribute("aria-current", "true");
  await expect(second).toHaveClass(/text-primary/);
  await expect(first).not.toHaveAttribute("aria-current", "true");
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
