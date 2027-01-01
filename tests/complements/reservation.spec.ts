import { expect, test, type Page } from "@playwright/test";

// La question, puis la réservation en deux étapes. Cal.com est simulé : aucun rendez-vous réel.

const REPONSES = ["Des tâches répétitives", "Des informations éparpillées", "Un produit à présenter", "Autre chose"];
const DATES = ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-11"];
const HEURES = Array.from({ length: 16 }, (_, i) => `${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

async function simuler(page: Page, { pris = false, perdu = false } = {}) {
  const envois: Record<string, unknown>[] = [];
  let refus = pris || perdu;
  await page.route("**/api/booking", async (route) => {
    const corps = route.request().postDataJSON();
    if (corps.action === "availability") {
      const data = DATES.map((date) => ({ date, slots: HEURES.slice(envois.length ? 1 : 0).map((time) => ({ start: `${date}T${time}:00.000Z`, time, label: time })) }));
      return route.fulfill({ json: { data } });
    }
    envois.push(corps);
    if (perdu && envois.length === 1) return route.abort();
    if (refus) {
      refus = false; // une seule fois
      return route.fulfill({ status: 409, json: { error: "Ce créneau n’est plus disponible. Choisissez-en un autre." } });
    }
    return route.fulfill({ json: { data: { uid: "essai", start: corps.start, status: "accepted" } } });
  });
  return envois;
}

const question = (page: Page) => page.getByRole("region", { name: /Quel problème voulez-vous résoudre/ });
const reservation = (page: Page) => page.getByRole("dialog", { name: "Réserver un appel" });
const reserver = (page: Page) => page.getByRole("navigation", { name: "Navigation principale" }).getByRole("button", { name: "Réserver un appel" });

/** Descend à la molette jusqu'en bas de la page. */
async function descendre(page: Page) {
  await question(page).waitFor({ state: "attached" });
  const pied = page.getByRole("contentinfo");
  for (let i = 0; i < 150; i++) {
    if (await pied.evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight + 2)) return;
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(90);
  }
}

async function remplir(page: Page) {
  await reservation(page).getByLabel("Votre nom").fill("Claire Martin");
  await reservation(page).getByLabel("Votre e-mail").fill("claire@exemple.fr");
  await reservation(page).getByRole("button", { name: "Choisir un créneau" }).click();
  await expect(reservation(page).getByText("Étape 2 sur 2")).toBeVisible();
  // Un lecteur d'écran entend la nouvelle étape.
  await expect(reservation(page).getByRole("heading", { name: "Choisissez un créneau" })).toBeFocused();
}

test("la question suit Méthode : quatre réponses alignées, et la réponse choisie remplit le formulaire", async ({ page }, info) => {
  await simuler(page);
  await page.goto("/");
  await descendre(page);
  const boutons = question(page).getByRole("button");
  await expect(boutons).toHaveText(REPONSES);
  await expect(boutons.last()).toBeInViewport({ ratio: 1 });
  await page.waitForTimeout(900);

  const boites = await boutons.evaluateAll((l) => l.map((e) => e.getBoundingClientRect().toJSON()));
  const colonnes = info.project.name === "telephone" ? 1 : 2;
  for (const [i, b] of boites.entries()) {
    expect(b.width).toBeCloseTo(boites[0].width, 0);
    expect(b.height).toBeCloseTo(boites[0].height, 0);
    expect(b.left).toBeCloseTo(boites[i % colonnes].left, 0);
    expect(b.top).toBeCloseTo(boites[i - (i % colonnes)].top, 0);
  }
  // Le titre tient dans la colonne : deux lignes sur téléphone, une seule ensuite.
  const titre = await question(page).getByRole("heading", { level: 2 }).evaluate((h) => {
    const lignes = [...h.children].map((e) => e.getBoundingClientRect());
    return { droite: Math.max(...lignes.map((l) => l.right)), colonne: h.getBoundingClientRect().right, hauts: new Set(lignes.map((l) => Math.round(l.top))).size };
  });
  expect(titre.droite).toBeLessThanOrEqual(titre.colonne + 0.5);
  expect(titre.hauts).toBe(colonnes === 1 ? 2 : 1);

  const probleme = reservation(page).getByLabel("Votre problème");
  await boutons.nth(1).click();
  await expect(probleme).toHaveValue(REPONSES[1]);
  await page.keyboard.press("Escape");
  await expect(reservation(page)).toBeHidden();
  await expect(boutons.nth(1)).toBeFocused();
  await boutons.last().click();
  await expect(probleme).toHaveValue("");
});

test("on réserve en deux étapes, et le problème part dans les notes", async ({ page }) => {
  const envois = await simuler(page);
  await page.goto("/");
  const place = await reserver(page).boundingBox();
  const bouton = await reserver(page).elementHandle();
  await reserver(page).click();
  const cadre = reservation(page);
  await expect(cadre.getByText("Étape 1 sur 2")).toBeVisible();
  // Le menu ne bouge pas quand la barre de défilement disparaît.
  expect((await bouton!.boundingBox())!.x).toBeCloseTo(place!.x, 0);
  await expect(cadre.getByRole("textbox")).toHaveCount(3);

  // Rien ne part tant qu'il manque quelque chose.
  await cadre.getByRole("button", { name: "Choisir un créneau" }).click();
  await expect(cadre.getByRole("alert")).toHaveCount(3);
  await cadre.getByLabel("Votre problème").fill("Je relance mes devis à la main");
  await remplir(page);

  const confirmer = cadre.getByRole("button", { name: "Confirmer l'appel" });
  await expect(confirmer).toBeDisabled();
  await expect(confirmer).toBeInViewport({ ratio: 1 });
  await cadre.getByRole("button", { name: "Jours suivants" }).click();
  await expect(cadre.getByRole("button", { name: /^Lundi 11 janvier/ })).toHaveAttribute("aria-pressed", "true");
  await cadre.getByRole("button", { name: "Jours précédents" }).click();
  await cadre.getByRole("button", { name: /^Mardi 5 janvier/ }).click();
  await cadre.getByRole("button", { name: "14:00" }).click();

  // Le retour garde ce qui est écrit.
  await cadre.getByRole("button", { name: "Revenir à votre besoin" }).click();
  await expect(cadre.getByLabel("Votre nom")).toHaveValue("Claire Martin");
  await cadre.getByRole("button", { name: "Choisir un créneau" }).click();
  await expect(cadre.getByRole("button", { name: "14:00" })).toHaveAttribute("aria-pressed", "true");
  expect(await confirmer.evaluate((e) => {
    const cadre = e.closest(".overflow-y-auto")!;
    return cadre.scrollWidth - cadre.clientWidth;
  })).toBeLessThanOrEqual(0);

  await confirmer.click();
  await expect(cadre.getByRole("heading", { name: "Votre appel est confirmé" })).toBeFocused();
  expect(envois).toHaveLength(1);
  expect(envois[0]).toMatchObject({
    start: "2027-01-05T14:00:00.000Z",
    attendee: { name: "Claire Martin", email: "claire@exemple.fr" },
    bookingFieldsResponses: { notes: "Je relance mes devis à la main" },
  });
  await cadre.getByRole("button", { name: "Fermer" }).last().click();
  await expect(cadre).toBeHidden();
});

test("un créneau pris entre-temps le dit, et on en choisit un autre", async ({ page }) => {
  const envois = await simuler(page, { pris: true });
  await page.goto("/");
  await reserver(page).click();
  const cadre = reservation(page);
  await cadre.getByLabel("Votre problème").fill("Trop de copier-coller");
  await remplir(page);
  await cadre.getByRole("button", { name: "9:00", exact: true }).click();
  await cadre.getByRole("button", { name: "Confirmer l'appel" }).click();
  await expect(cadre.getByRole("alert")).toContainText("n’est plus disponible");
  // La liste est rechargée : le créneau pris n'y est plus.
  await expect(cadre.getByRole("button", { name: "9:00", exact: true })).toHaveCount(0);
  await expect(cadre.getByRole("button", { name: "Confirmer l'appel" })).toBeDisabled();
  await cadre.getByRole("button", { name: "9:30", exact: true }).click();
  await cadre.getByRole("button", { name: "Confirmer l'appel" }).click();
  await expect(cadre.getByRole("heading", { name: "Votre appel est confirmé" })).toBeVisible();
  expect(envois).toHaveLength(2);
});

test("une réponse perdue ne pousse pas à réserver deux fois", async ({ page }) => {
  await simuler(page, { perdu: true });
  await page.goto("/");
  await reserver(page).click();
  const cadre = reservation(page);
  await cadre.getByLabel("Votre problème").fill("Trop de copier-coller");
  await remplir(page);
  await cadre.getByRole("button", { name: "9:00", exact: true }).click();
  await cadre.getByRole("button", { name: "Confirmer l'appel" }).click();
  await expect(cadre.getByRole("alert")).toContainText("Regardez vos e-mails avant de réessayer");
  await cadre.getByRole("button", { name: "Confirmer l'appel" }).click();
  await expect(cadre.getByRole("alert")).toContainText("peut-être déjà réservé à votre nom");
});

test("ouverte depuis la carte de présentation, la réservation rend le focus au menu", async ({ page }) => {
  await simuler(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Ouvrir la présentation d'Elias" }).click();
  await page.getByRole("dialog", { name: "Elias Sylla" }).getByRole("button", { name: "Réserver un appel" }).click();
  await expect(reservation(page)).toBeVisible();
  await page.waitForTimeout(600);
  await page.keyboard.press("Escape");
  await expect(reservation(page)).toBeHidden();
  await expect(reserver(page)).toBeFocused();
});

test("un téléphone qu'on tourne reste sur la question", async ({ page }, info) => {
  test.skip(info.project.name !== "ordinateur", "règle lui-même la taille : une fois suffit");
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/");
  await descendre(page);
  const auMilieu = () => question(page).evaluate((e) => {
    const { top, bottom } = e.getBoundingClientRect();
    return top < innerHeight / 2 && bottom > innerHeight / 2;
  });
  expect(await auMilieu()).toBe(true);
  for (const [width, height] of [[740, 360], [390, 700]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(800);
    await expect.poll(auMilieu).toBe(true);
  }
});
