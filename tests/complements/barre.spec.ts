import { expect, test } from "@playwright/test";

test("« Réserver un appel » reste en haut à droite du début à la fin, et la photo ouvre la présentation", async ({ page }) => {
  await page.goto("/");
  const barre = page.getByRole("navigation", { name: "Navigation principale" });
  const reserver = barre.getByRole("button", { name: "Réserver un appel" });
  await expect(barre.getByText("Elias Sylla")).toBeVisible();
  await expect(reserver).toBeVisible();
  const place = await reserver.boundingBox();
  const pied = page.getByRole("contentinfo");
  for (let i = 0; i < 120; i++) {
    expect(await reserver.boundingBox()).toEqual(place);
    expect(await reserver.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    if (await pied.evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight + 2)) break;
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(100);
  }
  await expect(pied).toBeInViewport();
  await barre.getByRole("button", { name: "Ouvrir la présentation d'Elias Sylla" }).click();
  await expect(page.getByRole("dialog", { name: "Elias Sylla" })).toBeVisible();
});
