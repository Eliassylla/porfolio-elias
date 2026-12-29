import { expect, test, type Locator, type Page } from "@playwright/test";

// Un test par scénario de specs/015-nouvel-accueil/spec.md, joué sur téléphone,
// tablette et ordinateur. La réservation est simulée : aucun rendez-vous réel.

const TITRE = "Automatisez ce qui vous ralentit.";
const PHRASE_1 = "Moins de tâches répétitives.";
const PHRASE_2 = "Plus de temps pour vos clients.";
const SERVICES = ["Automatisation", "Application sur mesure", "Vidéo de lancement"];
const METHODE = ["Méthode", "1 Cadrage", "2 Conception", "3 Réalisation", "4 Test", "5 Livraison"];

const service = (page: Page, nom: string) => page.getByRole("region", { name: nom, exact: true });

async function simulerReservation(page: Page) {
  const demain = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const debut = `${demain}T09:00:00.000Z`;
  await page.route("**/api/booking", async (route) => {
    const corps = route.request().postDataJSON();
    const data =
      corps.action === "availability"
        ? [{ date: demain, slots: [{ start: debut, time: "09:00", label: "09:00 à 09:30" }] }]
        : { uid: "essai", start: debut, status: "accepted" };
    await route.fulfill({ json: { data } });
  });
}

async function ouvrir(page: Page) {
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  await simulerReservation(page);
  await page.goto("/");
  return erreurs;
}

const haut = (cible: Locator) => cible.evaluate((el) => el.getBoundingClientRect().top);

/** Attend que le défilement adouci se pose : vingt images affichées de suite au même endroit.
 *  On compte les images, pas les secondes : sur une machine lente, la page peut se figer en route. */
const poser = (cible: Locator) =>
  cible.evaluate(
    (el) =>
      new Promise<void>((fini) => {
        let avant = el.getBoundingClientRect().top;
        let calmes = 0;
        let vues = 0;
        const image = () => {
          const y = el.getBoundingClientRect().top;
          calmes = y === avant ? calmes + 1 : 0;
          avant = y;
          if (calmes >= 20 || ++vues > 900) fini();
          else requestAnimationFrame(image);
        };
        requestAnimationFrame(image);
      }),
  );

/** Descend à la molette, comme un visiteur, jusqu'à ce que la cible soit bien à l'écran. */
async function amener(page: Page, cible: Locator) {
  const hauteur = page.viewportSize()!.height;
  for (let i = 0; i < 40; i++) {
    const reste = (await haut(cible)) - hauteur * 0.3;
    if (reste < hauteur * 0.05) return;
    const avant = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, Math.min(600, reste));
    await page.waitForFunction((y) => scrollY > y || scrollY + innerHeight >= document.documentElement.scrollHeight - 2, avant);
    await poser(cible);
    if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)) return;
  }
  throw new Error("La cible n'arrive jamais à l'écran.");
}

const titreServices = (page: Page) => page.getByRole("heading", { level: 2, name: "Services" });

/** Descend jusqu'à la fin de la transition : « Services » et la première carte sont posés, la suite s'affiche. */
async function passer(page: Page) {
  const suite = service(page, SERVICES[1]);
  await suite.waitFor({ state: "attached" });
  // Par petits gestes, en laissant le défilement adouci suivre.
  for (let i = 0; i < 90 && (await suite.evaluate((e) => getComputedStyle(e).opacity)) !== "1"; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(300);
  }
  await expect(titreServices(page)).toHaveCSS("opacity", "1");
  await expect(page.getByTestId("phrases")).toBeHidden();
}

const parcourir = (page: Page) => amener(page, page.getByRole("contentinfo"));

test("1. L'introduction se joue et tout est lisible en 3 secondes", async ({ page }) => {
  const erreurs = await ouvrir(page);
  await expect(page.getByTestId("intro")).toHaveAttribute("data-etat", "joue");
  await expect(page.getByTestId("intro")).toHaveAttribute("data-etat", "pret", { timeout: 4_000 });
  await expect(page.getByRole("heading", { level: 1, name: TITRE })).toBeVisible();
  await expect(page.getByText("Des automatisations, des applications et des vidéos de lancement", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Réserver un appel" }).first()).toBeVisible();
  expect(erreurs).toEqual([]);
});

test("2. Rien d'ancien ne reste", async ({ page }) => {
  await ouvrir(page);
  await parcourir(page);
  const titres = await page.locator("main h1, main h2, main h3").allInnerTexts();
  expect(titres.map((t) => t.replace(/\s+/g, " ").trim())).toEqual([TITRE, "Services", ...SERVICES, ...METHODE]);
  const texte = (await page.locator("body").innerText()).toLowerCase();
  for (const mot of ["agent ia", "agents ia", "opsagents", "audit", "notes"]) expect(texte).not.toContain(mot);
  await expect(page.getByRole("link", { name: "Projets" })).toHaveCount(0);
  await expect(page.getByRole("contentinfo")).toHaveText(`© ${new Date().getFullYear()} Elias Sylla`);
  expect((await page.title()).toLowerCase()).not.toContain("agenti");
});

test("3 et 4. Les phrases restent en place pendant la transition, puis la page repart", async ({ page }) => {
  await ouvrir(page);
  const phrases = page.getByTestId("phrases");
  await expect(phrases).toContainText(PHRASE_1);
  await expect(phrases).toContainText(PHRASE_2);
  const releves: { y: number; haut: number; vues: boolean }[] = [];
  for (let i = 0; i < 80; i++) {
    await page.mouse.wheel(0, 80);
    await page.waitForTimeout(90);
    releves.push({ y: await page.evaluate(() => scrollY), haut: await haut(phrases), vues: await phrases.isVisible() });
  }
  // Un relevé est « retenu » quand la page avance mais que les phrases ne bougent pas à l'écran.
  const retenus = releves.filter((r, i) => i > 0 && r.y > releves[i - 1].y + 20 && Math.abs(r.haut - releves[i - 1].haut) < 2);
  expect(retenus.length).toBeGreaterThan(5);
  // Tant qu'on les voit, elles sont en place ou elles y arrivent : jamais emportées vers le haut.
  for (const r of releves.filter((r) => r.vues)) expect(r.haut).toBeGreaterThan(-3);
  // Ensuite Services a pris leur place, et la page défile de nouveau.
  expect(releves[releves.length - 1].vues).toBe(false);
  expect(releves[releves.length - 1].haut).toBeLessThan(-100);
});

test("3 et 4 bis. Le scroll fait avancer la transition, dans les deux sens", async ({ page }) => {
  await ouvrir(page);
  const phrases = page.getByTestId("phrases");
  const decoupe = () => phrases.evaluate((e) => (e as HTMLElement).style.clipPath);
  await phrases.waitFor({ state: "attached" });
  for (let i = 0; i < 90 && !(await decoupe()).startsWith("path"); i++) {
    await page.mouse.wheel(0, 90);
    await page.waitForTimeout(350);
  }
  // Quand le visiteur s'arrête, les carrés s'arrêtent aussi.
  await page.waitForTimeout(2_500);
  const arretee = await decoupe();
  expect(arretee).toMatch(/^path/);
  await page.waitForTimeout(1_000);
  expect(await decoupe()).toBe(arretee);

  await passer(page);
  await expect(titreServices(page)).toBeInViewport();
  await expect(service(page, "Automatisation")).toBeInViewport();
  for (let i = 0; i < 80 && !(await phrases.isVisible()); i++) {
    await page.mouse.wheel(0, -120);
    await page.waitForTimeout(150);
  }
  await expect(phrases).toBeVisible();
});

test("5. Chaque service se joue à son arrivée et finit sur l'image validée", async ({ page }) => {
  await ouvrir(page);
  const cartes = [["Automatisation", "Équipe prévenue"], ["Application sur mesure", "Relancé"]];
  for (const [nom] of cartes) await expect(service(page, nom)).toHaveAttribute("data-etat", "attente");
  await passer(page);
  for (const [nom, fin] of cartes) {
    const carte = service(page, nom);
    await amener(page, carte);
    await expect(carte).toHaveAttribute("data-etat", "fini", { timeout: 12_000 });
    await expect(carte.getByText(fin, { exact: true })).toBeVisible();
  }
});

test("6. La vidéo se met en pause et repart", async ({ page }) => {
  await ouvrir(page);
  const carte = service(page, "Vidéo de lancement");
  await amener(page, carte);
  const video = carte.locator("video");
  const enPause = () => video.evaluate((v: HTMLVideoElement) => v.paused);
  await expect.poll(enPause).toBe(false);
  await carte.getByRole("button", { name: "Mettre la vidéo en pause" }).click();
  await expect.poll(enPause).toBe(true);
  await carte.getByRole("button", { name: "Lire la vidéo" }).click();
  await expect.poll(enPause).toBe(false);
});

test("7. La présentation s'ouvre, se ferme de trois façons et rend sa place", async ({ page }) => {
  await ouvrir(page);
  const photo = page.getByRole("button", { name: "Ouvrir la présentation d'Elias" });
  const carte = page.getByRole("dialog", { name: "Elias Sylla" });
  const place = await page.evaluate(() => scrollY);
  const fermer = [
    () => carte.getByRole("button", { name: "Fermer" }).click(),
    () => page.keyboard.press("Escape"),
    () => page.mouse.click(4, 4),
  ];
  for (const geste of fermer) {
    await photo.click();
    await expect(carte).toBeVisible();
    await expect(carte).toContainText("Automatisations, applications et vidéos de lancement");
    await expect(carte.getByText("Voir les projets")).toHaveCount(0);
    await geste();
    await expect(carte).toBeHidden();
    expect(await page.evaluate(() => scrollY)).toBe(place);
  }
  await expect(photo).toBeFocused();
});

for (const depart of ["l'introduction", "la présentation"]) {
  test(`8. La réservation s'ouvre et avance depuis ${depart}`, async ({ page }) => {
    await ouvrir(page);
    if (depart === "la présentation") {
      await page.getByRole("button", { name: "Ouvrir la présentation d'Elias" }).click();
      await page.getByRole("dialog", { name: "Elias Sylla" }).getByRole("button", { name: "Réserver un appel" }).click();
    } else {
      await page.getByTestId("intro").getByRole("button", { name: "Réserver un appel" }).click();
    }
    await expect(page.getByText("Étape 1 sur 3")).toBeVisible();
    await page.getByLabel("Votre activité et votre équipe").fill("Cabinet comptable, 4 personnes");
    await page.getByLabel("Quel processus vous fait perdre le plus de temps ?").fill("Les relances de devis sont faites à la main.");
    await page.getByLabel("Quel résultat aimeriez-vous obtenir en priorité ?").fill("Ne plus oublier aucune relance.");
    await page.getByRole("button", { name: "Choisir un créneau" }).click();
    await expect(page.getByText("Étape 2 sur 3")).toBeVisible();
    await page.getByRole("button", { name: /09:00/ }).first().click();
    await expect(page.getByRole("button", { name: "Continuer" })).toBeEnabled();
  });
}

test.describe("avec moins d'animations", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("9. Tout est lisible tout de suite, sans mouvement", async ({ page }) => {
    await ouvrir(page);
    await expect(page.getByTestId("intro")).toHaveAttribute("data-etat", "pret", { timeout: 500 });
    await expect(page.getByText(PHRASE_1)).toBeAttached();
    await expect(page.getByText(PHRASE_2)).toBeAttached();
    for (const nom of SERVICES.slice(0, 2)) await expect(service(page, nom)).toHaveAttribute("data-etat", "fini");
    const video = service(page, "Vidéo de lancement").locator("video");
    await amener(page, video);
    await page.waitForTimeout(600);
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });
});

test("10. Rien ne déborde, ne se chevauche ni n'est caché par la barre", async ({ page }) => {
  await ouvrir(page);
  const barre = (await page.getByRole("navigation", { name: "Navigation principale" }).boundingBox())!;
  const titre = (await page.getByRole("heading", { level: 1, name: TITRE }).boundingBox())!;
  expect(titre.y).toBeGreaterThanOrEqual(barre.y + barre.height);
  await passer(page);
  const services = (await page.getByRole("heading", { level: 2, name: "Services" }).boundingBox())!;
  expect(services.y).toBeGreaterThanOrEqual(barre.y + barre.height);
  await parcourir(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expect(page.getByTestId("phrases")).toBeHidden();
  const boites = await Promise.all(
    SERVICES.map((nom) => service(page, nom).evaluate((el) => ({ haut: el.getBoundingClientRect().top, bas: el.getBoundingClientRect().bottom }))),
  );
  for (let i = 1; i < boites.length; i++) expect(boites[i].haut).toBeGreaterThanOrEqual(boites[i - 1].bas - 1);
  const pied = (await page.getByRole("contentinfo").getByText("©").boundingBox())!;
  expect(pied.y).toBeGreaterThanOrEqual(barre.y + barre.height);
  expect(pied.y + pied.height).toBeLessThanOrEqual(page.viewportSize()!.height);
});
