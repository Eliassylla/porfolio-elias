import { useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GRAND_ECRAN, MOINS_D_ANIMATIONS, ORDINATEUR, TELEPHONE_DEBOUT, useMedia } from "@/hooks/useMedia";
import { decouper, grille } from "./carres";
import { LISSE, SORTIE, borne } from "./courbes";
import { DEBUT, FIN, RETOUR } from "./ecriture";
import { peindre } from "./peindre";
import { Mots, PhrasesImmobiles } from "./Phrases";
import { Services } from "./Services";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// La transition, en secondes de dessin : les carrés tombent, « Services » remonte à peine derrière eux,
// puis la caméra recule et pose, dans l'ordre : le titre, le nom du service et sa phrase, sa carte.
const CARRES = 0.95;
const CAMERA = [1.1, 0.75];
const TEXTE = [1.65, 0.35];
const CARTE = [2, 0.5];
const DUREE = CARTE[0] + CARTE[1];
const COULEURS = ["#1563FF", "#FFFFFF", "#A9C3FF"];

/** Sur ordinateur, le scroll écrit les phrases sur cette distance, puis il fait avancer la transition. */
const ECRITURE = 1300;
const RETENUE = 1800;

type Mode = "immobile" | "ordinateur" | "telephone" | "libre";

/** Au milieu de l'écran, avec ou sans défilement adouci. */
function centrer(element: Element) {
  const doux = ScrollSmoother.get();
  if (doux) doux.scrollTo(element, false, "center center");
  else element.scrollIntoView({ block: "center" });
}

/**
 * Un téléphone qu'on tourne change de mode, donc de hauteur de page : on ramène le service qu'on
 * regardait. `posee` dit si Services est vraiment à l'écran, ou encore derrière les phrases.
 */
function useMemePlace(mode: Mode) {
  const regarde = useRef<string | null>(null);
  const posee = useRef(false);
  useLayoutEffect(() => {
    if (mode === "libre" || mode === "immobile") posee.current = true;
    const services = document.querySelectorAll("section[aria-labelledby^=service-]");
    const milieu = new IntersectionObserver((releves) => {
      for (const { isIntersecting, target, boundingClientRect } of releves) {
        if (isIntersecting) regarde.current = target.getAttribute("aria-labelledby");
        // Entre deux services, on garde le dernier ; au-dessus du premier, il n'y en a plus.
        else if (target === services[0] && boundingClientRect.top > window.innerHeight / 2) regarde.current = null;
      }
    }, { rootMargin: "-50% 0px" });
    // Une image plus tard : GSAP a repris ses mesures.
    const image = requestAnimationFrame(() => {
      const avant = regarde.current && document.getElementById(regarde.current)?.closest("section");
      if (avant) centrer(avant);
      services.forEach((s) => milieu.observe(s));
    });
    return () => {
      cancelAnimationFrame(image);
      milieu.disconnect();
      if (!posee.current) regarde.current = null;
    };
  }, [mode]);
  return posee;
}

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
  const posee = useMemePlace(mode);

  if (mode === "immobile") return <><PhrasesImmobiles /><Services /></>;
  if (mode === "libre") return <PhrasesLibres key={String(uneLigne)} uneLigne={uneLigne} />;
  return <PassageRetenu key={mode} ordinateur={mode === "ordinateur"} uneLigne={uneLigne} posee={posee} />;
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

function PassageRetenu({ ordinateur, uneLigne, posee }: { ordinateur: boolean; uneLigne: boolean; posee: MutableRefObject<boolean> }) {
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
      const recul = LISSE(borne((t - CAMERA[0]) / CAMERA[1]));
      const pose = recul >= 1;
      grand.style.opacity = pose ? "0" : "1";
      grand.style.transform = `translate(${dx * recul}px, ${dy * recul + monte * hauteur * 0.08}px) scale(${1 - (1 - echelle) * recul})`;
      titre.style.opacity = pose ? "" : "0";

      const texte = SORTIE(borne((t - TEXTE[0]) / TEXTE[1]));
      for (const e of [nom, phrase]) {
        e.style.opacity = texte < 1 ? String(texte) : "";
        e.style.transform = texte < 1 ? `translateY(${(1 - texte) * 40}px)` : "";
      }

      const c = borne((t - CARTE[0]) / CARTE[1]);
      const loin = 1 - SORTIE(c);
      carte.style.opacity = c < 1 ? String(borne(c / 0.1)) : "";
      carte.style.transform = c < 1 ? `translateY(${loin * hauteur * 0.3}px) scale(${1 + 0.2 * loin})` : "";
      carte.style.transformOrigin = "35% 0";
      for (const e of suivants) e.style.opacity = c < 1 ? String(borne((c - 0.6) / 0.4)) : "";
    };

    const horloge = { t: 0 };
    const poser = () => {
      rendre(horloge.t);
      figer(horloge.t > 0);
      // La carte ralentit en se posant : à l'œil, elle est arrivée un peu avant la fin.
      posee.current = horloge.t >= DUREE - 0.15;
      if (posee.current) setOuverte(true);
    };
    mesurer();
    rendre(0);

    const longueur = () => (ordinateur ? ECRITURE + RETENUE : reserve.current!.offsetHeight);
    // Rien ne se joue tout seul : la transition avance et recule avec le scroll, à peine adouci.
    const suivre = (fait: number) => {
      const d = fait * longueur();
      if (ordinateur) peindre(mots.current!, 0.6 + (FIN + 0.3) * borne(d / (ECRITURE - 150)), uneLigne);
      const debut = ordinateur ? ECRITURE : longueur() * 0.14;
      // Elle finit un peu avant que la page reparte, pour qu'on voie Services posé.
      const vise = borne((d - debut) / (longueur() * (ordinateur ? 0.93 : 0.9) - debut)) * DUREE;
      if (ordinateur) {
        // À la souris, le scroll est déjà adouci (ScrollSmoother).
        horloge.t = vise;
        poser();
      } else gsap.to(horloge, { t: vise, duration: fait === 1 ? 0.1 : 0.22, ease: "power2.out", overwrite: true, onUpdate: poser });
    };

    const retenue = ScrollTrigger.create({
      trigger: zone.current,
      start: "top top",
      end: () => `+=${longueur()}`,
      // Sur téléphone c'est `sticky` qui retient la page : le navigateur le fait sans à-coup.
      pin: ordinateur ? racine : false,
      onUpdate: (s) => suivre(s.progress),
      onRefresh: (s) => {
        mesurer();
        // Page rechargée plus bas : la transition a déjà eu lieu.
        if (s.progress === 1) horloge.t = DUREE;
        poser();
      },
    });

    // Au clavier, on arrive aux cartes avant que la transition les montre : on va directement après elle.
    const montrer = ({ target }: FocusEvent) => {
      const bouton = target as HTMLElement;
      if (feuille.contains(bouton) || !bouton.matches(":focus-visible")) return;
      if (horloge.t >= DUREE) {
        // Mesurée une image plus tard : le navigateur décale d'abord la page lui-même, puis
        // ScrollSmoother annule ce décalage et laisse en bas une carte qui dépasse à peine.
        requestAnimationFrame(() => {
          const { top, bottom } = bouton.getBoundingClientRect();
          if (ScrollSmoother.get() && (top < 0 || bottom > window.innerHeight)) centrer(bouton);
        });
        return;
      }
      // Sa place une fois posé : la transition déplace encore les cartes.
      let y = bouton.offsetHeight / 2 - window.innerHeight / 2;
      for (let e: HTMLElement | null = bouton; e && e !== racine; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
      requestAnimationFrame(() => retenue.scroll(retenue.end + Math.max(1, y)));
    };
    racine.addEventListener("focusin", montrer);
    return () => racine.removeEventListener("focusin", montrer);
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
        {/* Plus haute que l'écran : sur iPhone, la page continue sous la barre d'adresse. */}
        <section ref={papier} data-testid="phrases" className="absolute inset-x-0 top-0 h-[calc(100lvh+12rem)] bg-papier">
          <div className="flex h-svh items-center justify-center">
            <Mots ref={mots} uneLigne={uneLigne} />
          </div>
          {!ordinateur && bouton}
        </section>
        <svg ref={eclats} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100lvh+12rem)] w-full" shapeRendering="crispEdges">
          {COULEURS.map((c) => <path key={c} fill={c} />)}
        </svg>
      </div>
      {!ordinateur && <div ref={reserve} className="h-[185svh]" />}
    </div>
  );
}
