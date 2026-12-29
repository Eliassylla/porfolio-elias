import { defineConfig, devices } from "@playwright/test";

// Parcours joués dans un vrai navigateur, sur le site construit. Lancés par GitHub
// (contrôle « Parcours »). `tests/captures` prend les images comparées aux écrans validés.
export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4173", locale: "fr-FR", timezoneId: "Europe/Paris" },
  webServer: { command: "npm run preview -- --port 4173 --strictPort", url: "http://localhost:4173", reuseExistingServer: false },
  projects: [
    { name: "telephone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 700 } } },
    { name: "tablette", use: { ...devices["Desktop Chrome"], viewport: { width: 820, height: 1180 } } },
    { name: "ordinateur", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
});
