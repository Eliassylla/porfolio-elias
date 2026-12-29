import { test, type Page } from "@playwright/test";

// Pas un test : des images de chaque scène, rangées dans `captures/`, et leurs mesures dans le
// journal (une ligne « MESURE » par moment), pour comparer à specs/015-nouvel-accueil/images.

/** Boîtes des éléments, lignes de texte comprises, et textes visibles qui se recouvrent. */
const relever = () => {
  const n = Math.round;
  const boite = (r: DOMRect) => [n(r.left), n(r.top), n(r.width), n(r.height)];
  const lignes = (el: Element | null) => {
    if (!el) return null;
    const plage = document.createRange();
    plage.selectNodeContents(el);
    return [...plage.getClientRects()].filter((r) => r.width > 1).map(boite);
  };
  const visible = (el: Element) => {
    let o = 1;
    for (let e: Element | null = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.visibility === "hidden" || s.display === "none") return 0;
      o *= Number(s.opacity);
    }
    return o;
  };
  const un = (s: string, racine: ParentNode = document) => {
    const el = [...racine.querySelectorAll(s)].find((e) => e.getClientRects().length);
    return el ? boite(el.getBoundingClientRect()) : null;
  };
  const ecran = (el: Element) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
  const textes = [...document.querySelectorAll("main svg text")].filter((t) => ecran(t) && visible(t) > 0.5);
  const heurts: string[] = [];
  textes.forEach((a, i) => textes.slice(i + 1).forEach((b) => {
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 5) heurts.push(`${a.textContent}/${b.textContent}`);
  }));
  const intro = document.querySelector("[data-testid=intro]")!;
  const phrases = document.querySelector("[data-testid=phrases]")!;
  const scene = phrases.querySelector<HTMLElement>("div");
  const carte = document.querySelector("[role=dialog]");
  return {
    ecran: [innerWidth, innerHeight, n(scrollY)],
    deborde: document.documentElement.scrollWidth - innerWidth,
    barre: un("nav[aria-label='Navigation principale']"),
    intro: ecran(intro)
      ? {
          etat: (intro as HTMLElement).dataset.etat,
          titre: lignes(intro.querySelector("h1")), texte: lignes(intro.querySelector("p")), bouton: un("button", intro),
          curseurs: [...intro.querySelectorAll("span")].map((e) => [e.textContent, visible(e) ? boite(e.getBoundingClientRect()) : 0]),
        }
      : undefined,
    phrases: ecran(phrases) && scene ? [boite(phrases.getBoundingClientRect()), [...scene.children].map((c) => [c.textContent, boite(c.getBoundingClientRect())]), scene.style.transform] : undefined,
    services: [...document.querySelectorAll("main h2, main h3, main h3 + p, main section section > div > svg, main video")]
      .filter(ecran).map((e) => [e.tagName, boite(e.getBoundingClientRect())]),
    etats: [...document.querySelectorAll<HTMLElement>("main section[aria-labelledby]")].map((e) => e.dataset.etat),
    vus: textes.map((t) => t.textContent).join("|"),
    heurts,
    carte: carte ? { boite: boite(carte.getBoundingClientRect()), photo: un("img", carte), nom: un("h2", carte), lignes: [...carte.querySelectorAll("dd")].map(lignes), bouton: un("button.mt-auto", carte), trop: carte.scrollHeight - carte.clientHeight } : undefined,
    pied: un("footer p"),
  };
};

async function photo(page: Page, appareil: string, nom: string) {
  await page.screenshot({ path: `captures/${appareil}-${nom}.jpg`, type: "jpeg", quality: 72 });
  console.log(`MESURE ${appareil} ${nom} ${JSON.stringify(await page.evaluate(relever))}`);
}

/** Descend doucement, en laissant le défilement adouci se poser. */
async function amener(page: Page, haut: () => Promise<number>, vise: number) {
  for (let i = 0; i < 60; i++) {
    const reste = (await haut()) - vise;
    if (reste < 8) return;
    await page.mouse.wheel(0, Math.min(500, reste));
    await page.waitForTimeout(150);
    for (let avant = NaN, h = await haut(); Math.abs(h - avant) > 1; h = await haut()) {
      avant = h;
      await page.waitForTimeout(120);
    }
  }
}

test("captures", async ({ page }, info) => {
  test.setTimeout(150_000);
  const a = info.project.name;
  page.on("console", (m) => { if (m.type() === "error") console.log(`CONSOLE ${a} ${m.text()}`); });
  await page.route("**/api/booking", (r) => r.fulfill({ json: { data: [] } }));
  await page.goto("/", { waitUntil: "commit" });
  await page.getByTestId("intro").waitFor();
  for (const t of [200, 900, 1300, 1700, 2300, 3600]) {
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
  for (let i = 0; i < 6; i++) {
    await photo(page, a, `3-phrases-${i + 1}`);
    if (a !== "telephone") await page.mouse.wheel(0, 210);
    await page.waitForTimeout(a === "telephone" ? 900 : 1500);
  }
  // La transition : on descend jusqu'à ce que les premiers carrés tombent, puis on la regarde.
  const partie = () => phrases.evaluate((e) => (e as HTMLElement).style.clipPath !== "none" || getComputedStyle(e).visibility === "hidden");
  for (let i = 0; i < 40 && !(await partie()); i++) {
    await page.mouse.wheel(0, 90);
    await page.waitForTimeout(60);
  }
  for (let i = 0; i < 16; i++) {
    await photo(page, a, `3-transition-${String(i + 1).padStart(2, "0")}`);
    await page.mouse.wheel(0, 130);
    await page.waitForTimeout(700);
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
      await photo(page, a, `${n}-${nom.split(" ")[0].toLowerCase().replace("é", "e")}-${String(t).padStart(4, "0")}`);
    }
  }
  for (let i = 0; i < 20; i++) await page.mouse.wheel(0, 400);
  await page.waitForTimeout(1500);
  await photo(page, a, "7-bas");
});
