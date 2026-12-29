import { expect, test } from "@playwright/test";

test("La barre propose de réserver une fois l'introduction passée, et la photo ouvre la présentation", async ({ page }) => {
  await page.goto("/");
  const barre = page.getByRole("navigation", { name: "Navigation principale" });
  const reserver = barre.getByRole("button", { name: "Réserver un appel" });
  await expect(barre.getByText("Elias Sylla")).toBeVisible();
  await expect(reserver).toBeHidden();
  for (let i = 0; i < 40 && !(await reserver.isVisible()); i++) {
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(120);
  }
  await expect(reserver).toBeVisible();
  for (let i = 0; i < 60 && (await page.evaluate(() => scrollY)) > 0; i++) {
    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(120);
  }
  await expect(reserver).toBeHidden();
  await barre.getByRole("button", { name: "Ouvrir la présentation d'Elias Sylla" }).click();
  await expect(page.getByRole("dialog", { name: "Elias Sylla" })).toBeVisible();
});
