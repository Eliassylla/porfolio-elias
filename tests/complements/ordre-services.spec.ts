import { expect, test } from "@playwright/test";

// Demande d'Elias du 2026-12-29 : « Services », puis Automatisation et sa phrase, puis la carte,
// qui reste en squelette tant qu'elle n'est pas entière à l'écran.

type Releve = { texteAvantCarte: number | null; departEntier: boolean | null; listeAvant: boolean };

test("La carte Automatisation arrive après son texte et attend d'être entière", async ({ page }) => {
  await page.goto("/");
  const service = page.getByRole("region", { name: "Automatisation", exact: true });
  await service.waitFor({ state: "attached" });
  // On regarde chaque image affichée : un relevé trop lent raterait le départ.
  await service.evaluate((el) => {
    const releve: Releve = { texteAvantCarte: null, departEntier: null, listeAvant: false };
    (window as unknown as { releve: Releve }).releve = releve;
    const [nom, , carte] = Array.from(el.children) as HTMLElement[];
    const liste = el.querySelector(".rang-1")!;
    const opacite = (e: Element) => Number(getComputedStyle(e).opacity);
    let cachee = false;
    const image = () => {
      if (opacite(carte) < 0.01) cachee = true;
      else if (cachee && releve.texteAvantCarte === null) releve.texteAvantCarte = opacite(nom);
      if (el.dataset.etat === "attente") {
        if (getComputedStyle(liste).visibility !== "hidden") releve.listeAvant = true;
      } else if (releve.departEntier === null) {
        const { top, bottom } = carte.getBoundingClientRect();
        releve.departEntier = top >= -12 && bottom <= innerHeight + 12;
      }
      requestAnimationFrame(image);
    };
    image();
  });
  for (let i = 0; i < 110 && (await service.getAttribute("data-etat")) === "attente"; i++) {
    await page.mouse.wheel(0, 80);
    await page.waitForTimeout(250);
  }
  await expect(service).not.toHaveAttribute("data-etat", "attente");
  await expect(service.getByText("Vos automatisations")).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { releve: Releve }).releve)).toEqual({
    texteAvantCarte: 1,
    departEntier: true,
    listeAvant: false,
  });
});

for (const [nom, second] of [["Automatisation", "Fiche créée"], ["Application sur mesure", "Signé"]]) {
  test(`${nom} : les exemples s'enchaînent, et un toucher les arrête`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto("/");
    const service = page.getByRole("region", { name: nom, exact: true });
    await service.waitFor({ state: "attached" });
    for (let i = 0; i < 140 && (await service.getAttribute("data-etat")) === "attente"; i++) {
      await page.mouse.wheel(0, 80);
      await page.waitForTimeout(250);
    }
    await expect(service.getByText(second, { exact: true })).toBeVisible({ timeout: 25_000 });
    await service.getByRole("button", { name: `Mettre l'animation ${nom} en pause` }).click();
    const dessin = () => service.locator("svg").evaluate((e) => e.outerHTML);
    await page.waitForTimeout(300);
    const arrete = await dessin();
    await page.waitForTimeout(3_000);
    expect(await dessin()).toBe(arrete);
    await service.getByRole("button", { name: `Reprendre l'animation ${nom}` }).click();
    await expect.poll(dessin).not.toBe(arrete);
  });
}

test("Après le troisième exemple, chaque carte revient au premier", async ({ page }) => {
  test.setTimeout(120_000);
  test.skip(page.viewportSize()?.width !== 820, "les deux cartes tiennent ensemble sur la tablette");
  await page.goto("/");
  const carte = (nom: string) => page.getByRole("region", { name: nom, exact: true });
  await carte("Application sur mesure").waitFor({ state: "attached" });
  for (let i = 0; i < 140 && (await carte("Application sur mesure").getAttribute("data-etat")) === "attente"; i++) {
    await page.mouse.wheel(0, 80);
    await page.waitForTimeout(250);
  }
  const tours = [
    ["Automatisation", "Reçu envoyé", "Retards trouvés"],
    ["Application sur mesure", "11 h", "suivi-clients-final-v3"],
  ];
  await Promise.all(tours.map(async ([nom, dernier, premier]) => {
    await expect(carte(nom).getByText(dernier, { exact: true })).toBeVisible({ timeout: 40_000 });
    await expect(carte(nom).getByText(premier, { exact: true })).toBeVisible({ timeout: 25_000 });
  }));
});
