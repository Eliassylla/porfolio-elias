import { test } from "@playwright/test";

// Temporaire : comprendre pourquoi le bouton pause échoue parfois sur tablette (parcours 6).
test.skip(({ viewport }) => viewport?.width !== 820, "tablette seulement");
for (let n = 0; n < 12; n++) {
  test(`pause ${n}`, async ({ page }) => {
    await page.goto("/");
    const carte = page.getByRole("region", { name: "Vidéo de lancement", exact: true });
    await carte.waitFor({ state: "attached" });
    const haut = () => carte.evaluate((e) => e.getBoundingClientRect().top);
    await page.evaluate(() => {
      const w = window as unknown as { J: string[] };
      w.J = [];
      const v = document.querySelector("section[aria-labelledby=service-video] video") as HTMLVideoElement;
      const b = v.parentElement!.querySelector("button")!;
      const note = (s: string) => w.J.push(`${Math.round(performance.now())} ${s} paused=${v.paused} t=${v.currentTime.toFixed(2)} r=${v.readyState} err=${v.error?.code ?? 0} «${b.getAttribute("aria-label")}» y=${Math.round(v.getBoundingClientRect().top)} meme=${v.isConnected}`);
      for (const t of ["play", "playing", "pause", "ended", "error", "seeking", "waiting", "emptied"]) v.addEventListener(t, () => note(t));
      for (const t of ["pointerdown", "pointerup", "click"]) document.addEventListener(t, (e) => note(`${t}:${(e.target as Element).tagName} ${e.clientX | 0},${e.clientY | 0} bouton=${JSON.stringify(b.getBoundingClientRect().toJSON(), ["left", "top", "width"])}`), true);
      for (const nom of ["play", "pause"] as const) {
        const vrai = v[nom].bind(v) as () => Promise<void>;
        v[nom] = (() => { note(`appel ${nom}`); return vrai(); }) as never;
      }
    });
    const pose = () => carte.evaluate(
    (el) =>
      new Promise<void>((fini) => {
        let avant = el.getBoundingClientRect().top;
        let calmes = 0;
        let vues = 0;
        const image = () => {
          const y = el.getBoundingClientRect().top;
          calmes = Math.abs(y - avant) < 0.3 ? calmes + 1 : 0;
          avant = y;
          if (calmes >= 20 || ++vues > 600) fini();
          else requestAnimationFrame(image);
        };
        requestAnimationFrame(image);
      }),
  );
    for (let i = 0; i < 40; i++) {
      const reste = (await haut()) - 1180 * 0.3;
      if (reste < 59) break;
      await page.mouse.wheel(0, Math.min(600, reste));
      await pose();
      if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)) break;
    }
    await page.waitForFunction(() => !(document.querySelector("section[aria-labelledby=service-video] video") as HTMLVideoElement).paused);
    await carte.getByRole("button", { name: "Mettre la vidéo en pause" }).click();
    await page.waitForTimeout(1500);
    const [arret, journal] = await page.evaluate(() => [(document.querySelector("section[aria-labelledby=service-video] video") as HTMLVideoElement).paused, (window as unknown as { J: string[] }).J] as const);
    console.log(`DIAG ${n} ${arret ? "OK" : "RATE"}\n${journal.map((l) => `DIAG ${n}   ${l}`).join("\n")}`);
  });
}
