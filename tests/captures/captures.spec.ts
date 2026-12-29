import { expect, test, type Page } from "@playwright/test";

// Pas un test : des images de chaque scène, rangées dans `captures/` pour les
// comparer à specs/015-nouvel-accueil/images.
const photo = (page: Page, appareil: string, nom: string) =>
  page.screenshot({ path: `captures/${appareil}-${nom}.jpg`, type: "jpeg", quality: 72 });

async function amener(page: Page, haut: () => Promise<number>, vise: number) {
  for (let i = 0; i < 250; i++) {
    const reste = (await haut()) - vise;
    if (reste < 6) return;
    await page.mouse.wheel(0, Math.min(140, Math.max(20, reste * 0.6)));
    await page.waitForTimeout(40);
  }
}

test("captures", async ({ page }, info) => {
  test.setTimeout(120_000);
  const a = info.project.name;
  await page.route("**/api/booking", (r) => r.fulfill({ json: { data: [] } }));
  await page.goto("/", { waitUntil: "commit" });
  await page.getByTestId("intro").waitFor();
  for (const t of [200, 700, 1300, 1900, 2500, 3600]) {
    await page.waitForFunction((ms) => performance.now() - Number(document.querySelector<HTMLElement>("[data-testid=intro]")?.dataset.debut ?? 1e9) >= ms, t);
    await photo(page, a, `1-intro-${String(t).padStart(4, "0")}`);
  }
  await page.getByRole("button", { name: "Ouvrir la présentation d'Elias" }).click();
  await page.waitForTimeout(900);
  await photo(page, a, "2-presentation");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  const phrases = page.getByTestId("phrases");
  await amener(page, () => phrases.evaluate((e) => e.getBoundingClientRect().top), 0);
  for (let i = 0; i < 7; i++) {
    await page.waitForTimeout(500);
    await photo(page, a, `3-phrases-${i + 1}`);
    await page.mouse.wheel(0, a === "telephone" ? 130 : 260);
  }
  for (const [n, nom, temps] of [
    ["4", "Automatisation", [300, 1500, 2700, 4200, 7000]],
    ["5", "Application sur mesure", [300, 1300, 2300, 3300, 4300, 7000]],
    ["6", "Vidéo de lancement", [300, 1300, 2300, 3700]],
  ] as const) {
    const s = page.getByRole("region", { name: nom, exact: true });
    await amener(page, () => s.evaluate((e) => e.getBoundingClientRect().top), a === "telephone" ? 90 : 110);
    const depart = Date.now();
    for (const t of temps) {
      await page.waitForTimeout(Math.max(0, depart + t - Date.now()));
      if (n === "4") {
        // Le scroll s'est posé sur Automatisation : la carte suivante n'a pas commencé.
        expect.soft(await page.getByRole("region", { name: "Application sur mesure", exact: true }).getAttribute("data-etat")).toBe("attente");
      }
      await photo(page, a, `${n}-${nom.split(" ")[0].toLowerCase().replace("é", "e")}-${String(t).padStart(4, "0")}`);
    }
  }
  for (let i = 0; i < 20; i++) await page.mouse.wheel(0, 400);
  await page.waitForTimeout(1500);
  await photo(page, a, "7-bas");
});
