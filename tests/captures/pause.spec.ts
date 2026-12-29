import { test } from "@playwright/test";

// Temporaire : comprendre pourquoi le bouton pause échoue parfois (parcours 6).
test.skip(({ viewport }) => viewport?.width !== 1440, "ordinateur seulement");
for (let n = 0; n < 3; n++) {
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
      document.getElementById("smooth-wrapper")?.addEventListener("scroll", () => note(`cadre scroll ${document.getElementById("smooth-wrapper")!.scrollTop}`));
      let vu = scrollY;
      addEventListener("scroll", () => { if (Math.abs(scrollY - vu) > 40) { note(`page ${vu} > ${scrollY}`); vu = scrollY; } });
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
      const reste = (await haut()) - 900 * 0.3;
      if (reste < 45) break;
      const y0 = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, Math.min(600, reste));
      await page.waitForFunction((y) => scrollY > y || scrollY + innerHeight >= document.documentElement.scrollHeight - 2, y0);
      await pose();
      if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)) break;
    }
    console.log(`DIAG ${n} pose haut=${await haut()} y=${await page.evaluate(() => `${scrollY} ${performance.now()} ${document.getElementById("smooth-wrapper")?.scrollTop} ${document.getElementById("smooth-content")?.style.transform}`)}`);
    await page.waitForFunction(() => !(document.querySelector("section[aria-labelledby=service-video] video") as HTMLVideoElement).paused);
    await carte.getByRole("button", { name: "Mettre la vidéo en pause" }).click({ trial: true, timeout: 250 }).catch((e) => console.log(String(e).split("\n").map((l) => `DIAG ${n} ESSAI ${l}`).join("\n")));
    await carte.getByRole("button", { name: "Mettre la vidéo en pause" }).click();
    await page.waitForTimeout(1500);
    const [arret, journal] = await page.evaluate(() => [(document.querySelector("section[aria-labelledby=service-video] video") as HTMLVideoElement).paused, (window as unknown as { J: string[] }).J] as const);
    console.log(`DIAG ${n} ${arret ? "OK" : "RATE"}\n${journal.map((l) => `DIAG ${n}   ${l}`).join("\n")}`);
  });
}
