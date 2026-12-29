import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import bureauTelephone from "@/assets/accueil/bureau-telephone.webp";
import bureauOrdinateur from "@/assets/accueil/bureau-ordinateur.webp";
import { businessInfo } from "@/data/business";
import { useBookingDialog } from "@/hooks/useBookingDialog";
import { MOINS_D_ANIMATIONS } from "@/hooks/useMedia";
import { ELAN, ENTREE_CURSEUR, LISSE, SORTIE, SORTIE_CURSEUR, borne, lueur } from "./courbes";

gsap.registerPlugin(useGSAP);

const { titre, texte, cta } = businessInfo.accueil;

// La scène a été dessinée sur 5 secondes, puis jouée en 3 (choix d'Elias).
const DUREE = 3;
const DESSIN = 5;

type Point = [number, number];
interface Zone { x: number; y: number; l: number; h: number }
interface Ligne extends Zone { rayon: number }

const CURSEURS = [
  { nom: "Automatisations", fond: "#00A651", encre: "#fff" },
  { nom: "Vidéos", fond: "#EF2CC0", encre: "#fff" },
  { nom: "Applications", fond: "#FFC629", encre: "#111114" },
];

/** Entrée, coin fixe, coin tiré, sortie, début d'entrée, début de sortie. */
function trajets(L: number, H: number, tel: boolean) {
  return [
    { entree: [-150, H * 0.86], fixe: [0, 1], tire: [1, 0], sortie: [L + 120, -90], a: 0.75, z: 3.25, courbure: [-70, -40, -60] },
    { entree: [L + 150, H * 0.3], fixe: [1, 0], tire: [0, 1], sortie: [-190, H * (tel ? 0.62 : 0.98)], a: 1.25, z: 3.65, courbure: [60, -30, 70] },
    { entree: [L * 0.4, H + 120], fixe: [0, 0], tire: [1, 1], sortie: [L + 150, H * 0.8], a: 1.75, z: 4.05, courbure: [40, 60, 60] },
  ] as { entree: Point; fixe: Point; tire: Point; sortie: Point; a: number; z: number; courbure: [number, number, number] }[];
}
const D_ENTREE = 0.75, D_TRACE = 0.62, D_SORTIE = 0.95;

function courbe(a: Point, b: Point, u: number, cx: number, cy: number): Point {
  const m: Point = [(a[0] + b[0]) / 2 + cx, (a[1] + b[1]) / 2 + cy];
  const f = (i: 0 | 1) => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * m[i] + u * u * b[i];
  return [f(0), f(1)];
}

/** Une boîte par ligne de texte, telle que le navigateur l'a coupée. */
function lignes(element: HTMLElement, origine: DOMRect) {
  const plage = document.createRange();
  plage.selectNodeContents(element);
  const corps = parseFloat(getComputedStyle(element).fontSize);
  const boites = Array.from(plage.getClientRects()).map((r) => ({
    x: r.left - origine.left,
    l: r.width,
    base: r.top - origine.top + r.height / 2 + corps * 0.364,
  }));
  return { corps, boites };
}

function mesurer(section: HTMLElement, h1: HTMLElement, p: HTMLElement, bouton: HTMLElement) {
  const o = section.getBoundingClientRect();
  const tel = o.width < 768;
  const marge = tel ? 12 : 16;
  const T = lignes(h1, o), S = lignes(p, o), B = bouton.getBoundingClientRect();
  const zone = (g: typeof T, haut: number, bas: number, my: number): Zone => {
    const x = Math.min(...g.boites.map((b) => b.x)) - marge;
    const d = Math.max(...g.boites.map((b) => b.x + b.l)) + marge;
    const y = g.boites[0].base - g.corps * haut - marge * my;
    return { x, y, l: d - x, h: g.boites[g.boites.length - 1].base - g.boites[0].base + g.corps * bas + marge * my * 2 };
  };
  const bloc = (g: typeof T, haut: number, h: number, rayon: number): Ligne[] =>
    g.boites.map((b) => ({ x: b.x, y: b.base - g.corps * haut, l: b.l, h: g.corps * h, rayon }));
  const b = { x: B.left - o.left, y: B.top - o.top, l: B.width, h: B.height };
  return {
    L: o.width,
    H: o.height,
    tel,
    echelle: tel ? 0.66 : Math.min(1.25, Math.max(0.8, o.width / 1200)),
    zones: [
      zone(T, 0.8, 1.04, 0.5),
      zone(S, 0.95, 1.35, 0.45),
      { x: b.x - marge * 0.7, y: b.y - marge * 0.7, l: b.l + marge * 1.4, h: b.h + marge * 1.4 },
    ] as Zone[],
    blocs: [bloc(T, 0.72, 0.78, 12), bloc(S, 0.78, 0.92, 7), [{ ...b, rayon: b.h / 2 }]] as Ligne[][],
  };
}

const polygone = (z: Zone) => `${z.x}px ${z.y}px, ${z.x + z.l}px ${z.y}px, ${z.x + z.l}px ${z.y + z.h}px, ${z.x}px ${z.y + z.h}px`;

export function Intro() {
  const reservation = useBookingDialog();
  const section = useRef<HTMLElement>(null);
  const pieces = useRef<(HTMLElement | null)[]>([]);
  const squelettes = useRef<(HTMLDivElement | null)[]>([]);
  const cadres = useRef<(HTMLDivElement | null)[]>([]);
  const curseurs = useRef<(HTMLDivElement | null)[]>([]);
  const [immobile] = useState(() => window.matchMedia(MOINS_D_ANIMATIONS).matches);

  // La barre montre son bouton de réservation une fois celui-ci sorti de l'écran (Header.tsx).
  useEffect(() => {
    const page = document.documentElement;
    const guet = new IntersectionObserver(([bouton]) => page.toggleAttribute("data-intro-passee", !bouton.isIntersecting), { rootMargin: "-72px 0px 0px" });
    guet.observe(pieces.current[2]!);
    return () => {
      guet.disconnect();
      page.removeAttribute("data-intro-passee");
    };
  }, []);

  useGSAP((_, contextSafe) => {
    const racine = section.current!;
    if (immobile || !contextSafe) return;
    const elements = pieces.current as HTMLElement[];
    let actif = true;
    let lecture: gsap.core.Tween | undefined;
    gsap.set(elements, { opacity: 0 });

    const finir = () => {
      if (racine.dataset.etat === "pret") return;
      actif = false;
      lecture?.kill();
      gsap.set(elements, { clearProps: "opacity,clipPath,filter" });
      gsap.set([...squelettes.current, ...cadres.current, ...curseurs.current], { display: "none" });
      racine.dataset.etat = "pret";
    };

    const jouer = contextSafe(() => {
      if (!actif) return;
      const m = mesurer(racine, elements[0], elements[1], elements[2]);
      const plan = trajets(m.L, m.H, m.tel);
      const decalages = elements.map((e) => {
        const r = e.getBoundingClientRect(), o = racine.getBoundingClientRect();
        return [r.left - o.left, r.top - o.top] as Point;
      });
      const etiquettes = curseurs.current.map((c) => (c!.lastElementChild as HTMLElement).offsetWidth);
      const barres = m.blocs.map((groupe, k) =>
        groupe.map((b) => {
          const div = document.createElement("div");
          div.style.cssText = `position:absolute;left:${b.x}px;top:${b.y}px;width:${b.l}px;height:${b.h}px;border-radius:${b.rayon}px;background:linear-gradient(90deg,transparent,rgb(255 255 255/.85),transparent) no-repeat rgb(255 255 255/.24);background-size:${m.L * 0.48}px 100%`;
          squelettes.current[k]!.append(div);
          return { div, x: b.x };
        }),
      );

      const rendre = (t: number) => {
        const sx = lueur(t) * m.L - m.L * 0.24;
        plan.forEach((p, k) => {
          const z = m.zones[k];
          const coin = (c: Point): Point => [z.x + z.l * c[0], z.y + z.h * c[1]];
          const A = coin(p.fixe), B = coin(p.tire);
          const u = ELAN(borne((t - p.a - D_ENTREE) / D_TRACE));
          const P: Point = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
          const r: Zone = { x: Math.min(A[0], P[0]), y: Math.min(A[1], P[1]), l: Math.abs(P[0] - A[0]), h: Math.abs(P[1] - A[1]) };
          const trace = t >= p.a + D_ENTREE && r.l > 1;

          const sq = squelettes.current[k]!.style;
          sq.display = u < 1 ? "block" : "none";
          if (u < 1) {
            sq.opacity = String(SORTIE(borne(t / 0.55)));
            sq.clipPath = trace
              ? `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${polygone(r)}, ${r.x}px ${r.y}px, 0 0)`
              : "none";
            for (const b of barres[k]) b.div.style.backgroundPosition = `${sx - b.x}px 0`;
          }

          const e = elements[k].style;
          const v = SORTIE(borne((t - p.a - D_ENTREE - 0.12) / 0.8));
          e.opacity = trace ? String(Math.min(1, 0.25 + v)) : "0";
          const flou = (1 - v) * 9 * (m.tel ? 0.8 : 1);
          e.filter = trace && flou > 0.12 ? `blur(${flou.toFixed(2)}px)` : "none";
          const [dx, dy] = decalages[k];
          e.clipPath = u < 1 ? `polygon(${polygone({ ...r, x: r.x - dx, y: r.y - dy })})` : "none";

          const visible = trace ? 1 - borne((t - p.z - 0.1) / 0.4) : 0;
          const c = cadres.current[k]!.style;
          c.opacity = String(visible);
          if (visible) {
            c.transform = `translate(${r.x}px, ${r.y}px)`;
            c.width = `${r.l}px`;
            c.height = `${r.h}px`;
          }

          const fleche = curseurs.current[k]!;
          const present = t >= p.a && t < p.z + D_SORTIE;
          fleche.style.visibility = present ? "visible" : "hidden";
          if (!present) return;
          const s = m.tel ? 0.6 : 1;
          const [c1, c2, c3] = p.courbure;
          const pos =
            t < p.a + D_ENTREE
              ? courbe(p.entree, A, ENTREE_CURSEUR((t - p.a) / D_ENTREE), 0, c1 * s)
              : t < p.z
                ? P
                : courbe(B, p.sortie, SORTIE_CURSEUR((t - p.z) / D_SORTIE), c2, c3 * s);
          const e0 = m.echelle, lw = etiquettes[k];
          let lx = 26 * e0, ly = (m.tel && k === 1 ? 22 : 30) * e0;
          if (k === 0) {
            const q = LISSE(borne((pos[0] - m.L * 0.35) / (m.L * 0.4)));
            lx = (26 + (12 - 26) * q) * e0 - lw * q;
            ly = (28 - 74 * q) * e0;
          }
          const limite = m.L - 6 - lw;
          if (pos[0] + lx > limite && pos[0] + lx < m.L + 20) {
            lx = limite - pos[0];
            if (k) ly = Math.max(ly, 38 * e0);
          }
          fleche.style.transform = `translate(${pos[0]}px, ${pos[1]}px)`;
          (fleche.lastElementChild as HTMLElement).style.transform = `translate(${lx}px, ${ly}px)`;
        });
      };

      const horloge = { t: 0 };
      rendre(0);
      racine.dataset.debut = String(performance.now());
      lecture = gsap.to(horloge, { t: DESSIN, duration: DUREE, ease: "none", onUpdate: () => rendre(horloge.t), onComplete: finir });
    });

    // Les lignes se mesurent avec la bonne police ; sans elle, on n'attend pas plus d'une demi-seconde.
    const polices = Promise.all([document.fonts.load("600 52px 'Inter Display'"), document.fonts.load("400 17px Inter")]);
    Promise.race([polices, new Promise((r) => setTimeout(r, 500))]).then(jouer, jouer);

    const largeur = racine.offsetWidth;
    const surTaille = () => { if (racine.offsetWidth !== largeur) finir(); };
    window.addEventListener("resize", surTaille);
    return () => {
      actif = false;
      window.removeEventListener("resize", surTaille);
    };
  }, { scope: section });

  return (
    <section
      ref={section}
      data-testid="intro"
      data-etat={immobile ? "pret" : "joue"}
      className="relative flex min-h-svh flex-col items-center overflow-hidden bg-[#2162df] px-5 pb-10 pt-[max(5.25rem,13svh)] text-center text-white md:pt-[max(6rem,13svh)]"
    >
      {/* Le texte tient dans le ciel : le bureau reste visible dessous. Sur un écran bas, le ciel et son voile passent d'abord. */}
      <picture aria-hidden="true">
        <source media="(min-width: 768px)" srcSet={bureauOrdinateur} />
        <img src={bureauTelephone} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[50%_85%] max-md:[@media(max-height:620px)]:object-[50%_50%] md:object-[50%_35%]" />
      </picture>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(16_56_176/.55)_max(54%,24rem),rgb(16_56_176/0)_max(70%,30rem))] md:bg-[linear-gradient(rgb(16_56_176/.42)_max(42%,18rem),rgb(16_56_176/0)_max(62%,27rem))]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 md:h-20 bg-linear-to-b from-papier/0 to-papier" />

      <h1
        ref={(e) => { pieces.current[0] = e; }}
        className="relative max-w-[6.3em] font-titre text-[min(13.33vw,5.25rem)] font-semibold leading-[1.05] tracking-[-0.038em] md:max-w-none md:text-[min(6.17vw,6rem)]"
      >
        {titre}
      </h1>
      <p
        ref={(e) => { pieces.current[1] = e; }}
        className="relative mt-[18px] max-w-[18.6em] text-[17px] leading-[25px] md:mt-5 md:max-w-[32.6em] md:text-[1.375rem] md:leading-8"
      >
        {texte}
      </p>
      <button
        ref={(e) => { pieces.current[2] = e; }}
        type="button"
        {...reservation}
        className="relative mt-8 h-[50px] rounded-full bg-white px-[26px] text-[17px] font-medium text-encre transition-colors hover:bg-bleu-clair focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-bleu md:mt-11 md:h-[3.25rem] md:text-[1.0625rem]"
      >
        {cta}
      </button>

      {!immobile && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {CURSEURS.map((c, k) => (
            <div key={c.nom} ref={(e) => { squelettes.current[k] = e; }} className="absolute inset-0" />
          ))}
          {CURSEURS.map((c, k) => (
            <div
              key={c.nom}
              ref={(e) => { cadres.current[k] = e; }}
              className="absolute left-0 top-0 rounded-[2px] border-[2.4px] opacity-0 md:border-[3px]"
              style={{ borderColor: c.fond, backgroundColor: `${c.fond}1f` }}
            />
          ))}
          {CURSEURS.map((c, k) => (
            <div key={c.nom} ref={(e) => { curseurs.current[k] = e; }} className="invisible absolute left-0 top-0">
              <svg viewBox="-2 -2 40 38" className="absolute -left-[1.3px] -top-[1.3px] w-[26.4px] md:-left-[2px] md:-top-[2px] md:w-10">
                <path d="M0 0L35 13L34 17L21 22L17 33L12 32Z" fill={c.fond} stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
              </svg>
              <span
                className="absolute left-0 top-0 whitespace-nowrap rounded-[4.6px] px-2 py-[3.5px] text-[11.9px] font-semibold leading-[15.5px] md:rounded-[7px] md:px-3 md:py-[5px] md:text-[18px] md:leading-6"
                style={{ backgroundColor: c.fond, color: c.encre }}
              >
                {c.nom}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
