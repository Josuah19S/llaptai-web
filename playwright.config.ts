import { defineConfig, devices } from "@playwright/test";

// E2E con backend mockeado vía page.route(); determinista y sin red externa.
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    // El origen importa para las rutas relativas; las vistas viven bajo /es.
    baseURL: "http://localhost:3100/es",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // En CI el build ya corrió en el job (evita construir dos veces); en local
    // el webServer se encarga de todo.
    command: process.env.CI
      ? "npm run start -- -p 3100"
      : "npm run build && npm run start -- -p 3100",
    url: "http://localhost:3100/es/translate",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
