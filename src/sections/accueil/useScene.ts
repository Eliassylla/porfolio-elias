import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/**
 * Une carte de service : son dessin est posé sur sa dernière image, `monter` la ramène au
 * début puis la rejoue. Elle démarre quand sa moitié est à l'écran, pour qu'on voie son début,
 * et reste sur sa fin.
 * `retenue` la garde sur sa première image.
 * Avec moins d'animations, on garde la dernière image.
 */
export function useScene(monter: (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => void, options: { immobile: boolean; variante: string; retenue?: boolean }) {
  const carte = useRef<HTMLDivElement>(null);
  const { immobile, variante, retenue = false } = options;

  useGSAP(
    () => {
      const racine = carte.current!;
      const service = racine.closest<HTMLElement>("section")!;
      if (immobile) {
        service.dataset.etat = "fini";
        return;
      }
      const q = gsap.utils.selector(racine);
      const lueur = racine.querySelector<SVGLinearGradientElement>(".lueur");
      const largeur = racine.querySelector("svg")!.viewBox.baseVal.width;
      const reflet = lueur
        ? gsap.fromTo(
            lueur,
            { attr: { x1: -largeur * 0.59, x2: -largeur * 0.11 } },
            { attr: { x1: largeur * 1.11, x2: largeur * 1.59 }, duration: 1.2, repeat: -1, repeatDelay: 0.4, ease: "sine.inOut", paused: true },
          )
        : undefined;
      const tl = gsap.timeline({
        paused: true,
        onStart: () => { service.dataset.etat = "joue"; reflet?.play(); },
        onComplete: () => { service.dataset.etat = "fini"; reflet?.kill(); },
      });
      monter(tl, q);
      // Changement de taille après la fin : on repose la dernière image, sans rejouer.
      if (service.dataset.etat === "fini") {
        tl.progress(1);
        return;
      }
      if (retenue) return;
      // On regarde l'écran, pas une position calculée : la page est retenue avant les cartes.
      const ecran = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        ecran.disconnect();
        tl.play();
      }, { rootMargin: "0px 0px -22% 0px", threshold: 0.5 });
      ecran.observe(racine);
      return () => ecran.disconnect();
    },
    { scope: carte, dependencies: [immobile, variante, retenue], revertOnUpdate: true },
  );

  return carte;
}
