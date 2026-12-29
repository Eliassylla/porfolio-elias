import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface Moment {
  /** L'instant où commence ce morceau de l'animation. */
  debut: number;
  exemple: number;
  /** Seule la première fois part du squelette d'attente. */
  premiere: boolean;
}
type Dessiner = (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, moment: Moment) => void;

/** Le temps de lire le résultat avant que la carte ne se recharge. */
const LECTURE = 2.4;

interface Options {
  immobile: boolean;
  /** Combien d'exemples la carte fait tourner. */
  exemples: number;
  /** La fait attendre encore, même entière. */
  retenue: boolean;
}

/**
 * Une carte de service. Elle attend en squelette d'être entière à l'écran, puis enchaîne ses
 * exemples sans fin : `raconter` joue l'exemple, `vider` fait place au suivant.
 * Elle s'arrête hors de l'écran, et un toucher la met en pause.
 * Avec moins d'animations, on garde la dernière image du premier exemple.
 */
export function useScene(raconter: Dessiner, vider: Dessiner, { immobile, exemples, retenue }: Options) {
  const carte = useRef<HTMLDivElement>(null);
  const [exemple, setExemple] = useState(0);
  const [enPause, setEnPause] = useState(false);
  const dejaJouee = useRef(false);
  const scene = useRef<gsap.core.Timeline | null>(null);
  const reflet = useRef<gsap.core.Tween | null>(null);
  const etat = useRef({ retenue, lancee: false, visible: false, entiere: false, voulue: true });

  const regler = () => {
    const e = etat.current;
    if (!e.lancee && e.entiere && !e.retenue) e.lancee = true;
    scene.current?.paused(!(e.lancee && e.visible && e.voulue));
    reflet.current?.paused(!(e.visible && e.voulue && !e.retenue));
  };

  useGSAP(
    () => {
      const service = carte.current!.closest<HTMLElement>("section")!;
      if (immobile) {
        service.dataset.etat = "fini";
        return;
      }
      const q = gsap.utils.selector(carte);
      const tl = gsap.timeline({ paused: true, onStart: () => { service.dataset.etat = "joue"; } });
      const moment = { exemple, premiere: !dejaJouee.current };
      raconter(tl, q, { ...moment, debut: 0 });
      tl.call(() => { service.dataset.etat = "fini"; }, [], tl.duration());
      vider(tl, q, { ...moment, debut: tl.duration() + LECTURE });
      tl.call(() => {
        dejaJouee.current = true;
        setExemple((i) => (i + 1) % exemples);
      }, [], tl.duration());
      scene.current = tl;
      regler();
      return () => { scene.current = null; };
    },
    { scope: carte, dependencies: [immobile, exemple], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (immobile) return;
      const racine = carte.current!;
      const largeur = racine.querySelector("svg")!.viewBox.baseVal.width;
      reflet.current = gsap.fromTo(
        ".lueur",
        { attr: { x1: -largeur * 0.59, x2: -largeur * 0.11 } },
        { attr: { x1: largeur * 1.11, x2: largeur * 1.59 }, duration: 1.2, repeat: -1, repeatDelay: 0.4, ease: "sine.inOut", paused: true },
      );
      // Une carte plus haute que l'écran (téléphone couché) ne sera jamais entière : on prend ce qui peut l'être.
      const seuil = Math.min(0.98, (0.9 * window.innerHeight) / racine.offsetHeight);
      // On regarde l'écran, pas une position calculée : la page est retenue avant les cartes.
      const ecran = new IntersectionObserver((releves) => {
        const r = releves[releves.length - 1];
        etat.current.visible = r.isIntersecting;
        etat.current.entiere = r.intersectionRatio >= seuil;
        regler();
      }, { threshold: [0, seuil] });
      ecran.observe(racine);
      return () => ecran.disconnect();
    },
    { scope: carte, dependencies: [immobile], revertOnUpdate: true },
  );

  useEffect(() => {
    etat.current.retenue = retenue;
    regler();
  }, [retenue]);

  const basculer = () => {
    etat.current.voulue = !etat.current.voulue;
    setEnPause(!etat.current.voulue);
    regler();
  };

  return { carte, exemple, enPause, basculer };
}
