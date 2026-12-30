import { expect, test, type Page } from "@playwright/test";

// La fin de Services : la carte vidéo grandit au scroll, devient claire, et Méthode apparaît dessous.

const ETAPES = ["Cadrage", "Conception", "Réalisation", "Test", "Livraison"];

/** Où en est la page, en chiffres : la vidéo agrandie, le titre de Méthode et ses étapes. */
const relever = (page: Page) =>
  page.evaluate(() => {
    const film = document.querySelector<HTMLElement>("[data-film]")!;
    const carte = film.parentElement!.getBoundingClientRect();
    const f = film.getBoundingClientRect();
    // Agrandie, la carte est une découpe dans un cadre qui a déjà la taille de l'écran.
    const [haut, droite, bas, gauche] = (film.style.clipPath.match(/inset\((.*?) round/)?.[1] ?? "0 0 0 0").split(" ").map(parseFloat)
      .reduce<number[]>((l, n, i, t) => (i ? l : [n, t[1] ?? n, t[2] ?? n, t[3] ?? t[1] ?? n]), []);
    const titre = document.querySelector<HTMLElement>("#methode")!;
    return {
      y: Math.round(scrollY),
      film: [f.left + gauche, f.top + haut, f.width - gauche - droite, f.height - haut - bas].map(Math.round),
      carte: [carte.left, carte.top, carte.width, carte.height].map(Math.round),
      cache: getComputedStyle(film.querySelector("video")!).visibility === "hidden",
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
  const places = () => etapes.evaluateAll((l) => l.map((e) => Number(getComputedStyle(e.querySelector(".dessin")!).opacity)));
  // D'un seul grand geste, elles arrivent quand même une par une : jamais deux en train d'apparaître.
  const suivi: number[][] = [];
  const compteur: string[] = [];
  for (let i = 0; i < 90; i++) {
    compteur.push((await etapes.nth(2).locator(".part").textContent())!);
    if (i % 6 === 0) await page.mouse.wheel(0, 900);
    const etat = await places();
    suivi.push(etat);
    if (etat.every((o) => o === 1)) break;
    await page.waitForTimeout(60);
  }
  for (const etat of suivi) {
    expect(etat.filter((o) => o > 0 && o < 1).length).toBeLessThanOrEqual(1);
    for (let i = 1; i < 5; i++) if (etat[i] > 0) expect(etat[i - 1]).toBe(1);
  }
  // Le compteur part de zéro et monte : jamais son chiffre final d'abord.
  const valeurs = compteur.map((c) => parseInt(c, 10));
  expect(valeurs[0]).toBe(0);
  for (let i = 1; i < valeurs.length; i++) expect(valeurs[i]).toBeGreaterThanOrEqual(valeurs[i - 1]);
  await expect(etapes.nth(2).locator(".part")).toHaveText("70 %");
  expect(suivi[suivi.length - 1]).toEqual([1, 1, 1, 1, 1]);
  for (let i = 0; i < 5; i++) await expect(etapes.nth(i)).toContainText(ETAPES[i]);

  // En remontant, la vidéo redevient une carte.
  for (let i = 0; i < 90; i++) {
    const { film, carte, cache } = await relever(page);
    if (!cache && film.every((n, k) => Math.abs(n - carte[k]) <= 1) && carte[1] > 0) break;
    await page.mouse.wheel(0, -200);
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(600);
  const retour = await relever(page);
  expect(retour.film).toEqual(retour.carte);
  expect(await places()).toEqual([0, 0, 0, 0, 0]);
});

test("aucune bande noire au-dessus de Méthode quand elle arrive ou repart", async ({ page }, info) => {
  test.setTimeout(240_000);
  await page.goto("/");
  await page.locator("[data-film]").waitFor({ state: "attached" });
  // À chaque image : où en est la section, et si elle est montrée.
  await page.evaluate(() => {
    const vus: { haut: number; montree: boolean }[] = [];
    (window as unknown as { vus: typeof vus }).vus = vus;
    const section = document.querySelector("section[aria-labelledby=methode]")!;
    const image = () => {
      vus.push({ haut: section.getBoundingClientRect().top, montree: getComputedStyle(section).opacity !== "0" });
      requestAnimationFrame(image);
    };
    image();
  });
  const haut = () => page.evaluate(() => document.querySelector("section[aria-labelledby=methode]")!.getBoundingClientRect().top);
  const relire = () => page.evaluate(() => (window as unknown as { vus: { haut: number; montree: boolean }[] }).vus.splice(0));
  for (let i = 0; i < 400; i++) {
    const y = await haut();
    if (y <= 0) break;
    // Vite jusqu'au dernier écran de scroll, puis par petits gestes.
    await page.mouse.wheel(0, y > 900 ? 500 : y > 200 ? 90 : 12);
    await page.waitForTimeout(y > 900 ? 250 : 60);
  }
  await page.waitForTimeout(900);
  expect(await haut()).toBeLessThanOrEqual(1);
  const aller = await relire();
  // On est bien passé là où la bande se voyait : la section à quelques pixels du haut.
  expect(aller.filter((v) => v.haut > 1 && v.haut < 90).length).toBeGreaterThan(3);
  console.log(info.project.name, "montrée trop tôt", Math.max(0, ...aller.filter((v) => v.montree).map((v) => v.haut)));
  for (const v of aller) if (v.montree) expect(v.haut).toBeLessThanOrEqual(1);
  // Et en remontant.
  for (let i = 0; i < 200 && (await haut()) < 90; i++) {
    await page.mouse.wheel(0, -30);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(600);
  const retour = await relire();
  for (const v of retour) if (v.montree) expect(v.haut).toBeLessThanOrEqual(1);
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
