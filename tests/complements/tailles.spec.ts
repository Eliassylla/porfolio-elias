import { expect, test, type Page } from "@playwright/test";

// Défauts trouvés à la relecture du chantier 15 : la page doit survivre à un changement de
// taille ou de réglage pendant qu'elle est ouverte.

const TITRE = "Automatisez ce qui vous ralentit.";

async function descendre(page: Page) {
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 150);
  await page.waitForTimeout(1_200);
}

// Ces tests règlent eux-mêmes la taille : une seule fois suffit.
test.skip(({ viewport }) => viewport?.width !== 1440, "joué sur ordinateur seulement");

test("La fenêtre change de taille au milieu des phrases", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.goto("/");
  await descendre(page);
  for (const width of [700, 1440, 700]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(500);
    await expect(page.getByRole("heading", { level: 1, name: TITRE })).toBeAttached();
    await expect(page.locator(".pin-spacer")).toHaveCount(width >= 768 ? 2 : 0);
  }
  // La fenêtre est restée étroite : la page est retenue comme sur un téléphone.
  const haut = () => page.getByTestId("phrases").evaluate((e) => Math.round(e.getBoundingClientRect().top));
  await page.evaluate(() => window.scrollTo(0, 0));
  for (let i = 0; i < 40 && (await haut()) > 0; i++) {
    await page.mouse.wheel(0, 60);
    await page.waitForTimeout(80);
  }
  for (let i = 0; i < 3; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(200);
    expect(await haut()).toBe(0);
  }
  expect(erreurs).toEqual([]);
});

test("Au clavier, la carte qui reçoit le focus est montrée", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(4_000);
  await page.getByRole("main").getByRole("button", { name: "Réserver un appel" }).focus();
  for (const nom of ["Automatisation", "Application sur mesure"]) {
    await page.keyboard.press("Tab");
    const bouton = page.getByRole("button", { name: `Mettre l'animation ${nom} en pause` });
    await expect(bouton).toBeFocused();
    await expect(bouton).toBeInViewport({ ratio: 0.9 });
    await expect(page.getByTestId("phrases")).toBeHidden();
    await expect(page.getByRole("region", { name: nom, exact: true })).not.toHaveAttribute("data-etat", "attente");
  }
});

test("Un téléphone qu'on tourne garde le service qu'on regardait", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/");
  const video = page.getByRole("region", { name: "Vidéo de lancement" });
  await video.waitFor({ state: "attached" });
  const milieu = () => video.evaluate((e) => {
    const { top, bottom } = e.getBoundingClientRect();
    return top < window.innerHeight / 2 && bottom > window.innerHeight / 2;
  });
  for (let i = 0; i < 100 && !(await milieu()); i++) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(500);
  await page.setViewportSize({ width: 740, height: 360 });
  await expect.poll(milieu).toBe(true);
  await page.waitForTimeout(500);
  await page.setViewportSize({ width: 390, height: 700 });
  await expect.poll(milieu).toBe(true);
});

test("Le visiteur réduit les animations pendant la visite", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.goto("/");
  await descendre(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(500);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.getByTestId("phrases").getByText("Plus de temps pour vos clients.")).toBeVisible();
  await expect(page.getByTestId("phrases").locator(".sr-only")).toHaveCount(0);
  for (const nom of ["Automatisation", "Application sur mesure"]) {
    await expect(page.getByRole("region", { name: nom, exact: true })).toHaveAttribute("data-etat", "fini");
  }
  expect(erreurs).toEqual([]);
});

test("Un téléphone couché : scroll libre, et bouton de la carte accessible", async ({ page }) => {
  await page.setViewportSize({ width: 915, height: 360 });
  await page.goto("/");
  await page.getByRole("heading", { level: 1, name: TITRE }).waitFor();
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.getByRole("button", { name: "Ouvrir la présentation d'Elias" }).click();
  const bouton = page.getByRole("dialog", { name: "Elias Sylla" }).getByRole("button", { name: "Réserver un appel" });
  await bouton.scrollIntoViewIfNeeded();
  await expect(bouton).toBeInViewport({ ratio: 1 });
});

test("Sur téléphone, un toucher met la phrase en pause et un autre la relance", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/");
  const phrases = page.getByTestId("phrases");
  const ecrit = () => phrases.locator("[aria-hidden=true]").innerText();
  for (let i = 0; i < 20 && (await phrases.evaluate((e) => e.getBoundingClientRect().top)) > 40; i++) {
    await page.mouse.wheel(0, 60);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Mettre l'animation du texte en pause" }).click();
  const fige = await ecrit();
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(350);
    expect(await ecrit()).toBe(fige);
  }
  await page.getByRole("button", { name: "Reprendre l'animation du texte" }).click();
  await expect.poll(ecrit, { intervals: [80], timeout: 8_000 }).not.toBe(fige);
});
