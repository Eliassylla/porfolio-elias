import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GRAND_ECRAN, MOINS_D_ANIMATIONS, ORDINATEUR, TELEPHONE_DEBOUT, useMedia } from "@/hooks/useMedia";
import { decouper, grille } from "./carres";
import { ELAN, SORTIE, borne } from "./courbes";
import { DEBUT, FIN, RETOUR } from "./ecriture";
import { peindre } from "./peindre";
import { Mots, PhrasesImmobiles } from "./Phrases";
import { Services } from "./Services";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// La transition, en secondes : les carrés tombent, « Services » remonte à peine derrière eux,
// puis la caméra recule et pose le titre et la première carte à leur place.
const CARRES = 0.95;
const CAMERA = [1.15, 1.05];
const DUREE = CAMERA[0] + CAMERA[1];
const COULEURS = ["#1563FF", "#FFFFFF", "#A9C3FF"];

/** Sur ordinateur, le scroll écrit les phrases sur cette distance, puis la transition se joue. */
const ECRITURE = 1300;
const RETENUE = 1000;

type Mode = "immobile" | "ordinateur" | "telephone" | "libre";

/**
 * Les deux phrases, puis Services, au même endroit de l'écran. Chaque mode est monté à part :
 * quand la fenêtre change, GSAP rend la section à sa place avant que React ne la retire.
 */
export function Passage() {
  const uneLigne = useMedia(ORDINATEUR);
  const grand = useMedia(GRAND_ECRAN);
  const debout = useMedia(TELEPHONE_DEBOUT);
  const immobile = useMedia(MOINS_D_ANIMATIONS);
  const mode: Mode = immobile ? "immobile" : grand ? "ordinateur" : debout ? "telephone" : "libre";

  if (mode === "immobile") return <><PhrasesImmobiles /><Services /></>;
  if (mode === "libre") return <PhrasesLibres key={String(uneLigne)} uneLigne={uneLigne} />;
  return <PassageRetenu key={mode} ordinateur={mode === "ordinateur"} uneLigne={uneLigne} />;
}

/** Écrit et efface les phrases en boucle tant qu'elles sont à l'écran ; un toucher met en pause. */
function useBoucle(active: boolean, uneLigne: boolean) {
  const cadre = useRef<HTMLElement>(null);
  const mots = useRef<HTMLDivElement>(null);
  const boucle = useRef<gsap.core.Timeline | null>(null);
  const visible = useRef(false);
  const cachee = useRef(false);
  const [enPause, setEnPause] = useState(false);
  const voulue = useRef(true);

  const regler = () => {
    boucle.current?.paused(!(visible.current && voulue.current && !cachee.current));
  };
  /** Fige le texte pendant la transition, et tant que Services le cache. */
  const figer = (oui: boolean) => {
    cachee.current = oui;
    regler();
  };

  useGSAP(() => {
    const horloge = { t: 0.6 };
    const rendre = () => peindre(mots.current!, horloge.t, uneLigne);
    rendre();
    if (!active) return;
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none", onUpdate: rendre } });
    tl.to(horloge, { t: DEBUT, duration: DEBUT - 0.6 }).fromTo(
      horloge,
      { t: DEBUT },
      { t: RETOUR, duration: RETOUR - DEBUT, repeat: -1, immediateRender: false },
    );
    boucle.current = tl;
    const ecran = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      regler();
    }, { threshold: 0.5 });
    ecran.observe(cadre.current!);
    return () => ecran.disconnect();
  }, { dependencies: [] });

  const basculer = () => {
    voulue.current = !voulue.current;
    setEnPause(!voulue.current);
    regler();
  };

  const bouton = (
    <button
      type="button"
      onClick={basculer}
      aria-label={enPause ? "Reprendre l'animation du texte" : "Mettre l'animation du texte en pause"}
      className="absolute inset-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-bleu"
    />
  );
  return { cadre, mots, bouton, figer };
}

/** Écran trop bas pour retenir la page (téléphone couché) : les sections se suivent simplement. */
function PhrasesLibres({ uneLigne }: { uneLigne: boolean }) {
  const { cadre, mots, bouton } = useBoucle(true, uneLigne);
  return (
    <>
      <section ref={cadre} data-testid="phrases" className="relative flex h-svh items-center justify-center overflow-hidden">
        <Mots ref={mots} uneLigne={uneLigne} />
        {bouton}
      </section>
      <Services />
    </>
  );
}

function PassageRetenu({ ordinateur, uneLigne }: { ordinateur: boolean; uneLigne: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLDivElement>(null);
  const eclats = useRef<SVGSVGElement>(null);
  const affiche = useRef<HTMLParagraphElement>(null);
  const reserve = useRef<HTMLDivElement>(null);
  const [ouverte, setOuverte] = useState(false);
  const { cadre: papier, mots, bouton, figer } = useBoucle(!ordinateur, uneLigne);

  useGSAP(() => {
    const racine = section.current!;
    const feuille = papier.current!;
    const grand = affiche.current!;
    const couleurs = Array.from(eclats.current!.children);
    const titre = racine.querySelector<HTMLElement>("h2")!;
    const [premier, ...suivants] = Array.from(racine.querySelectorAll<HTMLElement>("section[aria-labelledby]"));
    const [nom, phrase, carte] = Array.from(premier.children) as HTMLElement[];

    let mesures: { carres: ReturnType<typeof grille>; dx: number; dy: number; echelle: number; hauteur: number };
    // Des mesures de mise en page (offset*) : elles ne dépendent pas des transformations en cours.
    const mesurer = () => {
      const corps = (e: HTMLElement) => parseFloat(getComputedStyle(e).fontSize);
      const centre = (e: HTMLElement) => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2];
      const [ax, ay] = centre(grand), [tx, ty] = centre(titre);
      mesures = {
        carres: grille(feuille.offsetWidth, feuille.offsetHeight, ordinateur ? 16 : 6),
        dx: tx - ax,
        dy: ty - ay,
        echelle: corps(titre) / corps(grand),
        hauteur: window.innerHeight,
      };
    };

    const rendre = (t: number) => {
      const { carres, dx, dy, echelle, hauteur } = mesures;
      const p = borne(t / CARRES);
      const { reste, eclats: allumes } = decouper(carres, p);
      feuille.style.clipPath = p > 0 && p < 1 ? `path("${reste || "M0 0"}")` : "none";
      feuille.style.visibility = p < 1 ? "visible" : "hidden";
      couleurs.forEach((c, i) => c.setAttribute("d", allumes[i]));

      const monte = 1 - SORTIE(borne((t - 0.2) / 0.95));
      const recul = ELAN(borne((t - CAMERA[0]) / CAMERA[1]));
      const pres = 1 - recul;
      const pose = recul >= 1;
      grand.style.opacity = pose ? "0" : "1";
      grand.style.transform = `translate(${dx * recul}px, ${dy * recul + monte * hauteur * 0.08}px) scale(${1 - (1 - echelle) * recul})`;
      titre.style.opacity = pose ? "" : "0";
      carte.style.transform = pose ? "" : `translateY(${pres * hauteur * 0.45}px) scale(${1 + 0.5 * pres})`;
      carte.style.transformOrigin = "35% 0";
      carte.style.opacity = recul > 0 ? "" : "0";
      const arrive = pose ? "" : String(borne((recul - 0.6) / 0.4));
      for (const e of [nom, phrase]) {
        e.style.opacity = arrive;
        e.style.transform = pose ? "" : `translateY(${pres * 62}px)`;
      }
      for (const e of suivants) e.style.opacity = arrive;
    };

    const horloge = { t: 0 };
    mesurer();
    rendre(0);
    const transition = gsap.to(horloge, {
      t: DUREE,
      duration: DUREE,
      ease: "none",
      paused: true,
      onUpdate: () => rendre(horloge.t),
      onComplete: () => setOuverte(true),
      onReverseComplete: () => figer(false),
    });

    const longueur = () => (ordinateur ? ECRITURE + RETENUE : reserve.current!.offsetHeight);
    const depart = () => (ordinateur ? ECRITURE : longueur() * 0.25);
    let partie = false;
    const suivre = (fait: number) => {
      const d = fait * longueur();
      if (ordinateur) peindre(mots.current!, 0.6 + (FIN + 0.3) * borne(d / (ECRITURE - 150)), uneLigne);
      if (!partie && d >= depart()) partie = true;
      else if (partie && d < depart() - 80) partie = false;
      else if (!partie) return;
      if (!partie) {
        transition.timeScale(1.6).reverse();
        return;
      }
      figer(true);
      transition.timeScale(1).play();
      // Elle se joue seule ; si le visiteur continue de descendre, elle avance avec lui, pour
      // être finie quand la page repart.
      const auMoins = borne((d - depart()) / ((longueur() - depart()) * 0.96));
      if (transition.progress() < auMoins) transition.progress(auMoins);
    };

    ScrollTrigger.create({
      trigger: zone.current,
      start: "top top",
      end: () => `+=${longueur()}`,
      // Sur téléphone c'est `sticky` qui retient la page : le navigateur le fait sans à-coup.
      pin: ordinateur ? racine : false,
      onUpdate: (s) => suivre(s.progress),
      onRefresh: (s) => {
        mesurer();
        rendre(horloge.t);
        // Page rechargée plus bas : la transition a déjà eu lieu.
        if (s.progress < 1 || partie) return;
        partie = true;
        figer(true);
        transition.progress(1);
      },
    });
  }, { dependencies: [] });

  return (
    <div ref={zone} className="relative">
      <div ref={section} className={ordinateur ? "relative overflow-x-clip" : "sticky top-0 overflow-x-clip"}>
        <Services retenue={!ouverte} />
        <p
          ref={affiche}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[calc(50svh-0.5em)] mx-auto w-fit font-titre text-[21.9vw] font-semibold leading-none tracking-[-0.033em] text-white md:text-[min(15vw,11rem)]"
        >
          Services
        </p>
        <section ref={papier} data-testid="phrases" className="absolute inset-x-0 top-0 h-lvh bg-papier">
          <div className="flex h-svh items-center justify-center">
            <Mots ref={mots} uneLigne={uneLigne} />
          </div>
          {!ordinateur && bouton}
        </section>
        <svg ref={eclats} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-lvh w-full" shapeRendering="crispEdges">
          {COULEURS.map((c) => <path key={c} fill={c} />)}
        </svg>
      </div>
      {!ordinateur && <div ref={reserve} className="h-[130svh]" />}
    </div>
  );
}
