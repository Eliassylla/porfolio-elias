import { useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GRAND_ECRAN, MOINS_D_ANIMATIONS, ORDINATEUR, TELEPHONE_DEBOUT, useMedia } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";
import { decouper, grille } from "./carres";
import { LISSE, SORTIE, borne } from "./courbes";
import { DEBUT, FIN, RETOUR } from "./ecriture";
import { peindre } from "./peindre";
import { Mots, PhrasesImmobiles } from "./Phrases";
import { conduireEtapes } from "./etapes";
import { Methode } from "./Methode";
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

/** La seconde transition : la carte vidéo grandit, s'éclaircit et devient Méthode. Distance sur ordinateur. */
const AGRANDIE = 1500;

type Mode = "immobile" | "ordinateur" | "telephone" | "libre";

/** Au milieu de l'écran, avec ou sans défilement adouci. */
function centrer(element: Element) {
  const doux = ScrollSmoother.get();
  if (doux) {
    doux.scrollTo(element, false, "center center");
    return;
  }
  // Tant que la page est retenue (`sticky`), l'élément avance moins que le défilement : on s'y reprend.
  for (let essai = 0; essai < 8; essai++) {
    const { top, height } = element.getBoundingClientRect();
    if (Math.abs(top + height / 2 - window.innerHeight / 2) < 4) return;
    element.scrollIntoView({ block: "center", behavior: "instant" });
  }
}

/** Méthode à sa place, ses étapes déjà arrivées : la fin de la distance où la page est retenue. */
function poserMethode(section: HTMLElement) {
  const reste = section.parentElement!.getBoundingClientRect().bottom - section.offsetHeight;
  const doux = ScrollSmoother.get();
  if (doux) doux.scrollTop(doux.scrollTop() + reste);
  else window.scrollBy({ top: reste, behavior: "instant" });
}

/**
 * Un téléphone qu'on tourne change de mode, donc de hauteur de page : on ramène le service, Méthode
 * ou la question qu'on regardait. `posee` dit si Services est vraiment à l'écran, ou encore derrière les phrases.
 */
function useMemePlace(mode: Mode) {
  const regarde = useRef<string | null>(null);
  const posee = useRef(false);
  useLayoutEffect(() => {
    if (mode === "libre" || mode === "immobile") posee.current = true;
    const services = document.querySelectorAll("section[aria-labelledby^=service-]");
    const methode = document.querySelector("section[aria-labelledby=methode]")!;
    const question = document.querySelector("section[aria-labelledby=question]")!;
    const milieu = new IntersectionObserver((releves) => {
      for (const { isIntersecting, target, boundingClientRect } of releves) {
        if (isIntersecting) regarde.current = target.getAttribute("aria-labelledby");
        // Entre deux services, on garde le dernier ; au-dessus du premier, il n'y en a plus.
        // Méthode monte sous la vidéo : quand on la quitte vers le haut, c'est la vidéo qu'on regarde.
        else if (target === methode && boundingClientRect.top > window.innerHeight / 2) regarde.current = services[services.length - 1].getAttribute("aria-labelledby");
        else if (target === question && boundingClientRect.top > window.innerHeight / 2) regarde.current = "methode";
        else if (target === services[0] && boundingClientRect.top > window.innerHeight / 2) regarde.current = null;
      }
    }, { rootMargin: "-50% 0px" });
    // Une image plus tard : GSAP a repris ses mesures.
    const image = requestAnimationFrame(() => {
      const avant = regarde.current && document.getElementById(regarde.current)?.closest("section");
      if (avant === methode) poserMethode(avant);
      else if (avant) centrer(avant);
      [...services, methode, question].forEach((s) => milieu.observe(s));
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

  if (mode === "immobile") return <><PhrasesImmobiles /><Services /><div><Methode /></div></>;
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
  const methode = useRef<HTMLElement>(null);
  useGSAP(() => conduireEtapes(methode.current!, false), { dependencies: [] });
  return (
    <>
      <section ref={cadre} data-testid="phrases" className="relative flex h-svh items-center justify-center overflow-hidden">
        <Mots ref={mots} uneLigne={uneLigne} />
        {bouton}
      </section>
      <Services />
      <div><Methode ref={methode} /></div>
    </>
  );
}

function PassageRetenu({ ordinateur, uneLigne, posee }: { ordinateur: boolean; uneLigne: boolean; posee: MutableRefObject<boolean> }) {
  const zone = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLDivElement>(null);
  const eclats = useRef<SVGSVGElement>(null);
  const affiche = useRef<HTMLParagraphElement>(null);
  const reserve = useRef<HTMLDivElement>(null);
  const dehors = useRef<HTMLDivElement>(null);
  const reserveFin = useRef<HTMLDivElement>(null);
  const voile = useRef<HTMLDivElement>(null);
  const grandTitre = useRef<HTMLParagraphElement>(null);
  const methode = useRef<HTMLElement>(null);
  const agrandissement = useRef<ScrollTrigger | null>(null);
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
      trigger: dehors.current,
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
      // Le bouton de la vidéo est en bas de sa carte : centré, il lancerait déjà l'agrandissement.
      const cible = bouton.closest<HTMLElement>("[data-film]")?.parentElement ?? bouton;
      if (horloge.t >= DUREE) {
        // Mesurée une image plus tard : le navigateur décale d'abord la page lui-même, puis
        // ScrollSmoother annule ce décalage et laisse en bas une carte qui dépasse à peine.
        requestAnimationFrame(() => {
          const doux = ScrollSmoother.get();
          const { top, bottom } = bouton.getBoundingClientRect();
          // Pour la vidéo, il a centré le bouton lui-même et déjà lancé l'agrandissement : on revient juste avant.
          if (doux && cible !== bouton) doux.scrollTop(agrandissement.current!.start);
          else if (doux && (top < 0 || bottom > window.innerHeight)) centrer(cible);
        });
        return;
      }
      // Sa place une fois posé : la transition déplace encore les cartes.
      let y = cible.offsetHeight / 2 - window.innerHeight / 2;
      for (let e: HTMLElement | null = cible; e && e !== racine; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
      requestAnimationFrame(() => retenue.scroll(retenue.end + Math.max(1, y)));
    };
    racine.addEventListener("focusin", montrer);
    return () => {
      racine.removeEventListener("focusin", montrer);
      gsap.killTweensOf(horloge);
    };
  }, { dependencies: [] });

  // La carte vidéo grandit, là où la vidéo en est, jusqu'à remplir l'écran. Elle devient floue et claire,
  // « Méthode » s'écrit en grand, puis va se poser à sa place : la section est dessous, exactement au même endroit.
  useGSAP(() => {
    const racine = section.current!;
    const suite = methode.current!;
    const film = racine.querySelector<HTMLElement>("[data-film]")!;
    const carte = film.parentElement!;
    const video = film.querySelector("video")!;
    const pause = film.querySelector("button")!;
    const titre = suite.querySelector("h2")!;
    const mot = grandTitre.current!;

    let m: { x: number; y: number; l: number; h: number; L: number; H: number; F: number; rayon: number; dx: number; dy: number; echelle: number };
    const mesurer = () => {
      // Des écarts entre boîtes, au dixième de pixel : ils ne dépendent ni du scroll ni de la page retenue.
      const ecran = papier.current!.firstElementChild as HTMLElement;
      const r = racine.getBoundingClientRect(), c = carte.getBoundingClientRect();
      const s = suite.getBoundingClientRect(), t = titre.getBoundingClientRect();
      const corps = (e: HTMLElement) => parseFloat(getComputedStyle(e).fontSize);
      const reserveBas = 12 * parseFloat(getComputedStyle(document.documentElement).fontSize);
      // Sur iPhone, l'écran est plus haut quand la barre d'adresse se replie.
      const H = Math.max(window.innerHeight, papier.current!.offsetHeight - reserveBas);
      m = {
        // Page retenue, le bas de Services est au bas de l'écran.
        x: c.left - r.left, y: ecran.offsetHeight - (r.bottom - c.top), l: c.width, h: c.height, L: r.width, H,
        // Elle dépasse en bas : la page continue sous la barre d'adresse, et le fond sombre s'y verrait.
        F: H + reserveBas,
        rayon: ordinateur ? 35 : 28,
        dx: t.left + t.width / 2 - s.left - r.width / 2,
        dy: t.top + t.height / 2 - s.top - H / 2,
        echelle: corps(titre) / corps(mot),
      };
      if (!ordinateur) zone.current!.style.top = `calc(100svh - ${zone.current!.offsetHeight}px)`;
    };

    // Pendant la transition, la carte a déjà la taille de l'écran : seule sa découpe s'ouvre et se referme.
    // Changer sa taille à chaque image l'arrondirait au pixel, et le cadre tremblerait.
    let etalee = false;
    const etaler = (oui: boolean) => {
      etalee = oui;
      const { x, y, L, H, F } = m;
      const cote = Math.max(L, F);
      gsap.set(film, oui
        ? { left: -x, top: -y, right: "auto", bottom: "auto", width: L, height: F, borderRadius: 0, backgroundColor: "transparent" }
        : { clearProps: "left,top,right,bottom,width,height,borderRadius,backgroundColor,clipPath" });
      gsap.set(video, oui
        ? { position: "absolute", left: (L - cote) / 2, top: (F - cote) / 2, width: cote, height: cote, maxWidth: "none", willChange: "transform" }
        : { clearProps: "all" });
      gsap.set(mot, oui ? { bottom: F - H } : { clearProps: "bottom" });
      if (!oui) pause.style.transform = "";
    };

    const rendre = (p: number) => {
      const k = LISSE(borne(p / 0.5));
      const clair = borne((p - 0.44) / 0.3);
      if (p > 0 !== etalee) etaler(p > 0);
      if (p > 0) {
        const { x, y, l, h, L, F, rayon } = m;
        const reste = 1 - k;
        const [haut, droite, bas, gauche] = [y * reste, (L - x - l) * reste, (F - y - h) * reste, x * reste];
        film.style.clipPath = `inset(${haut}px ${droite}px ${bas}px ${gauche}px round ${rayon * reste}px)`;
        // La vidéo est carrée : elle couvre toujours la découpe, au même cadrage que dans la carte.
        const cote = Math.max(L, F), carree = Math.max(l, h) + 2;
        const echelle = ((carree + (cote - carree) * k) / cote) * (1 + 0.08 * clair);
        video.style.transform = `translate3d(${(gauche - droite) / 2}px, ${(haut - bas) / 2}px, 0) scale(${echelle})`;
        video.style.filter = clair > 0 && clair < 1 ? `blur(${(14 * clair).toFixed(1)}px)` : "";
        pause.style.transform = `translate(${-droite}px, ${-bas}px)`;
      }
      voile.current!.style.opacity = String(clair);
      // Une fois l'écran couvert, le fond dessous devient clair aussi : au bord, un arrondi au pixel près
      // laissait un filet noir.
      for (const e of [dehors.current!, racine.firstElementChild as HTMLElement]) e.style.backgroundColor = k >= 1 ? "var(--color-papier)" : "";
      pause.style.opacity = String(1 - borne(p / 0.12));
      pause.style.visibility = p < 0.12 ? "" : "hidden";

      const nait = SORTIE(borne((p - 0.52) / 0.2));
      const pose = LISSE(borne((p - 0.76) / 0.22));
      mot.style.opacity = String(nait);
      mot.style.transform = `translate(${m.dx * pose}px, ${m.dy * pose}px) scale(${(0.92 + 0.08 * nait) * (1 - (1 - m.echelle) * pose)})`;

      // Tant que la page est retenue, la section monte encore : montrée avant d'être tout en haut, elle
      // laisserait voir le fond sombre au-dessus d'elle, puis glisserait jusqu'à sa place. L'image finale
      // tient donc l'écran jusque-là, et elle reste derrière la section, claire, si le scroll va plus vite.
      mot.style.visibility = arrivee ? "hidden" : "";
      video.style.visibility = p >= 1 ? "hidden" : "";
      suite.style.opacity = arrivee ? "" : "0";
      suite.style.pointerEvents = arrivee ? "" : "none";
    };

    const horloge = { p: 0 };
    /** La section est en haut de l'écran : la page repart avec elle. */
    let arrivee = false;
    mesurer();
    rendre(0);
    const longueur = () => (ordinateur ? AGRANDIE : reserveFin.current!.offsetHeight);
    const debut = () => {
      const ecran = papier.current!.firstElementChild as HTMLElement;
      return dehors.current!.getBoundingClientRect().top + window.scrollY + zone.current!.offsetHeight - ecran.offsetHeight;
    };
    // Le début laisse la carte entière à l'écran, et la fin laisse « Méthode » se poser avant que la page reparte.
    const place = (progress: number) => borne((progress - 0.06) / 0.89);
    agrandissement.current = ScrollTrigger.create({
      ...(ordinateur
        ? { trigger: racine, start: "bottom bottom", end: () => `+=${longueur()}`, pin: racine }
        : { start: debut, end: () => debut() + longueur() }),
      onUpdate: ({ progress }) => {
        const vise = place(progress);
        arrivee = progress === 1;
        // Tout en haut, la carte finit de se refermer en douceur : elle suit la page, rien ne la presse.
        if (ordinateur || progress === 1) {
          gsap.killTweensOf(horloge);
          horloge.p = vise;
          rendre(vise);
        } else {
          // La section s'efface dès que la page est retenue de nouveau, sans attendre l'adoucissement.
          rendre(horloge.p);
          gsap.to(horloge, { p: vise, duration: 0.2, ease: "power2.out", overwrite: true, onUpdate: () => rendre(horloge.p) });
        }
      },
      onRefresh: ({ progress }) => {
        mesurer();
        gsap.killTweensOf(horloge);
        arrivee = progress === 1;
        horloge.p = place(progress);
        if (etalee) etaler(true);
        rendre(horloge.p);
      },
    });
    const arreter = conduireEtapes(suite, ordinateur ? "pin" : "sticky");
    return () => {
      arreter();
      gsap.killTweensOf(horloge);
    };
  }, { dependencies: [] });

  const suite = (
    <>
      <div ref={voile} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-papier opacity-0" />
      <p
        ref={grandTitre}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 m-auto size-fit font-titre text-[21.9vw] font-semibold leading-none tracking-[-0.033em] text-encre opacity-0 md:text-[min(15vw,11rem)]"
      >
        Méthode
      </p>
    </>
  );

  return (
    <>
      {/* `isolate` : la vidéo agrandie reste derrière Méthode, qui vient après. */}
      <div ref={dehors} className="relative isolate bg-nuit">
        {/* Sur téléphone, `sticky` retient aussi la fin de Services : son bas reste au bas de l'écran. */}
        <div ref={zone} className={ordinateur ? "relative" : "sticky"}>
          <div ref={section} className={ordinateur ? "relative overflow-x-clip" : "sticky top-0 overflow-x-clip"}>
            <Services retenue={!ouverte} suite={suite} />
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
        {!ordinateur && <div ref={reserveFin} className="h-[150svh]" />}
      </div>
      {/* Remontée d'un écran : elle arrive sous la vidéo agrandie quand la page repart. */}
      <div className="-mt-[100svh] bg-papier">
        <Methode ref={methode} className={cn("min-h-svh", !ordinateur && "sticky top-0")} />
        {!ordinateur && <div aria-hidden="true" />}
      </div>
    </>
  );
}
