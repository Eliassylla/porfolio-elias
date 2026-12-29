import { expect, test, type Page } from "@playwright/test";

// La fin de Services : la carte vidéo grandit au scroll, devient claire, et Méthode apparaît dessous.

const ETAPES = ["Cadrage", "Conception", "Réalisation", "Test", "Livraison"];

/** Où en est la page, en chiffres : la vidéo agrandie, le titre de Méthode et ses étapes. */
const relever = (page: Page) =>
  page.evaluate(() => {
    const film = document.querySelector<HTMLElement>("[data-film]")!;
    const carte = film.parentElement!.getBoundingClientRect();
    const f = film.getBoundingClientRect();
    const titre = document.querySelector<HTMLElement>("#methode")!;
    return {
      y: Math.round(scrollY),
      film: [f.left, f.top, f.width, f.height].map(Math.round),
      carte: [carte.left, carte.top, carte.width, carte.height].map(Math.round),
      cache: getComputedStyle(film).visibility === "hidden",
      methode: getComputedStyle(titre.closest("section")!).opacity,
      titre: Math.round(titre.getBoundingClientRect().top),
      large: document.documentElement.scrollWidth - innerWidth,
      ecran: [innerWidth, innerHeight],
    };
  });

test("la carte vidéo grandit jusqu'à l'écran, puis Méthode prend sa place, et on peut revenir", async ({ page }, info) => {
  test.setTimeout(240_000);
  await page.goto("/");
  await page.locator("[data-film]").waitFor({ state: "attached" });
  const vus: Awaited<ReturnType<typeof relever>>[] = [];
  const pas = info.project.name === "telephone" ? 90 : 140;
  for (let i = 0; i < 170; i++) {
    const etat = await relever(page);
    if (etat.carte[1] < etat.ecran[1]) vus.push(etat);
    if (etat.cache && etat.methode === "1") break;
    // Vite jusqu'à la carte, puis par petits gestes.
    await page.mouse.wheel(0, etat.carte[1] > etat.ecran[1] * 1.4 ? 500 : pas);
    await page.waitForTimeout(etat.carte[1] > etat.ecran[1] * 1.4 ? 350 : 260);
  }
  for (const v of vus) console.log(info.project.name, JSON.stringify(v));
  const [L, H] = vus[0].ecran;
  const fin = vus[vus.length - 1];
  expect(fin.cache).toBe(true);
  // Elle a grandi en restant sur place : la page était retenue.
  const grandit = vus.filter((v) => !v.cache && v.film[2] > v.carte[2] + 4);
  expect(grandit.length).toBeGreaterThan(2);
  expect(Math.max(...grandit.map((v) => v.carte[1])) - Math.min(...grandit.map((v) => v.carte[1]))).toBeLessThanOrEqual(2);
  // Elle remplit l'écran avant de laisser la place.
  const pleine = vus.filter((v) => !v.cache && v.film[2] >= L && v.film[3] >= H);
  expect(pleine.length).toBeGreaterThan(0);
  for (const v of pleine) expect(v.film.slice(0, 2).every((n) => Math.abs(n) <= 1)).toBe(true);
  for (const v of vus) expect(v.large).toBeLessThanOrEqual(0);

  await expect(page.getByRole("heading", { level: 2, name: "Méthode" })).toBeInViewport();
  const etapes = page.getByRole("region", { name: "Méthode" }).getByRole("listitem");
  await expect(etapes).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    await etapes.nth(i).scrollIntoViewIfNeeded();
    await expect(etapes.nth(i)).toContainText(ETAPES[i]);
    await expect(etapes.nth(i)).toHaveCSS("opacity", "1", { timeout: 8_000 });
  }

  // En remontant, la vidéo redevient une carte.
  for (let i = 0; i < 60; i++) {
    const { film, carte, cache } = await relever(page);
    if (!cache && film.every((n, k) => Math.abs(n - carte[k]) <= 1) && carte[1] > 0) break;
    await page.mouse.wheel(0, -200);
    await page.waitForTimeout(250);
  }
  const retour = await relever(page);
  expect(retour.film).toEqual(retour.carte);
});

test("les cinq étapes se lisent sans chevauchement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const etapes = page.getByRole("region", { name: "Méthode" }).getByRole("listitem");
  await expect(etapes).toHaveCount(5);
  const boites = await etapes.evaluateAll((l) => l.map((e) => { const b = e.getBoundingClientRect(); return { x: b.left, d: b.right, y: b.top, b: b.bottom, deborde: e.scrollWidth - e.clientWidth }; }));
  console.log(JSON.stringify(boites.map((b) => Object.values(b).map(Math.round))));
  for (let i = 1; i < 5; i++) expect(boites[i].x >= boites[i - 1].d - 1 || boites[i].y >= boites[i - 1].b - 1).toBe(true);
  for (const b of boites) expect(b.deborde).toBeLessThanOrEqual(1);
});
