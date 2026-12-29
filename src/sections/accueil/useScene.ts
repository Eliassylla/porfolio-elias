import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/**
 * Une carte de service : son dessin est posé sur sa dernière image, `monter` la ramène au
 * début puis la rejoue. Elle attend sur sa première image d'être entière à l'écran, se joue,
 * et reste sur sa fin.
 * `retenue` la fait attendre encore, même entière.
 * Avec moins d'animations, on garde la dernière image.
 */
export function useScene(monter: (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => void, options: { immobile: boolean; variante: string; retenue?: boolean }) {
  const carte = useRef<HTMLDivElement>(null);
  const { immobile, variante, retenue = false } = options;
  const attendre = useRef(retenue);
  const essayer = useRef(() => {});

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
        onStart: () => { service.dataset.etat = "joue"; },
        onComplete: () => { service.dataset.etat = "fini"; reflet?.kill(); },
      });
      monter(tl, q);
      // Changement de taille après la fin : on repose la dernière image, sans rejouer.
      if (service.dataset.etat === "fini") {
        tl.progress(1);
        return;
      }
      let entiere = false;
      essayer.current = () => {
        if (!entiere || attendre.current) return;
        ecran.disconnect();
        tl.play();
      };
      // Une carte plus haute que l'écran (téléphone couché) ne sera jamais entière : on prend ce qui peut l'être.
      const seuil = Math.min(0.98, (0.9 * window.innerHeight) / racine.offsetHeight);
      // On regarde l'écran, pas une position calculée : la page est retenue avant les cartes.
      const ecran = new IntersectionObserver((releves) => {
        const e = releves[releves.length - 1];
        reflet?.paused(!e.isIntersecting);
        entiere = e.intersectionRatio >= seuil;
        essayer.current();
      }, { threshold: [0, seuil] });
      ecran.observe(racine);
      return () => {
        ecran.disconnect();
        essayer.current = () => {};
      };
    },
    { scope: carte, dependencies: [immobile, variante], revertOnUpdate: true },
  );

  useEffect(() => {
    attendre.current = retenue;
    essayer.current();
  }, [retenue]);

  return carte;
}
