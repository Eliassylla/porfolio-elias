import { forwardRef, useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { businessInfo } from "@/data/business";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const BLEU = "#1D5BFF", CIEL = "#A9C3FF", JAUNE = "#FFC629", VERT = "#12A150", ENCRE = "#111114";
const FLECHE = "M0 0L35 13L34 17L21 22L17 33L12 32Z";

type Boite = [number, number, number, number];
const TETE: Boite = [14, 14, 92, 18], GAUCHE: Boite = [14, 39, 42, 39], DROITE: Boite = [63, 39, 43, 39];

const Bloc = ({ b: [x, y, width, height], fill, nom, r = 8 }: { b: Boite; fill: string; nom?: string; r?: number }) => (
  <rect className={nom} {...{ x, y, width, height, fill }} rx={r} />
);
/** L'emplacement prévu, encore vide. */
const Place = ({ b: [x, y, l, h] }: { b: Boite }) => (
  <rect className="place" x={x + 0.8} y={y + 0.8} width={l - 1.6} height={h - 1.6} rx={8} fill="none" stroke="#A9B4D0" strokeWidth={1.6} strokeDasharray="4 3.4" />
);
const Curseur = ({ x, y }: { x: number; y: number }) => (
  <g className="curseur">
    <path transform={`translate(${x} ${y}) scale(.46)`} d={FLECHE} fill={ENCRE} stroke="#fff" strokeWidth={4.4} strokeLinejoin="round" />
  </g>
);
const Page = ({ children }: { children: ReactNode }) => (
  <>
    <rect width={120} height={92} rx={16} fill="#fff" />
    {children}
  </>
);

/** Le même écran, d'une étape à l'autre : le prix, le plan, la construction, l'essai, l'outil en service. */
const DESSINS: ReactNode[] = [
  <Page>
    <Bloc nom="ligne" b={[14, 16, 52, 8]} r={4} fill="#C9C9D3" />
    <Bloc nom="ligne" b={[14, 32, 92, 6]} r={3} fill="#E4E4EA" />
    <Bloc nom="ligne" b={[14, 44, 80, 6]} r={3} fill="#E4E4EA" />
    <g className="prix">
      <Bloc b={[14, 62, 44, 16]} fill={BLEU} />
      <text x={36} y={74} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#fff">Prix</text>
    </g>
  </Page>,
  <Page><Place b={TETE} /><Place b={GAUCHE} /><Place b={DROITE} /></Page>,
  <Page>
    <Place b={TETE} /><Place b={GAUCHE} /><Place b={DROITE} />
    <Bloc nom="pose" b={TETE} fill={BLEU} />
    <Bloc nom="pose" b={GAUCHE} fill={CIEL} />
    <g className="tenu">
      <g transform="translate(68 30) rotate(9 21 19)">
        <rect x={1} y={4} width={43} height={39} rx={8} fill="#0B1F55" opacity={0.13} />
        <rect width={43} height={39} rx={8} fill={JAUNE} />
      </g>
      <Curseur x={92} y={52} />
    </g>
  </Page>,
  <Page>
    <Bloc b={TETE} fill={BLEU} />
    <Bloc nom="gauche" b={[14, 39, 26, 39]} fill={CIEL} />
    <Bloc nom="droite" b={[47, 39, 59, 39]} fill={JAUNE} />
    <g className="demande" opacity={0}>
      <Curseur x={74} y={46} />
      <rect x={38} y={62} width={66} height={17} rx={6} fill={ENCRE} />
      <text x={71} y={74.2} textAnchor="middle" fontSize={10} fontWeight={600} fill="#fff">Plus grand</text>
    </g>
    <path className="coche" pathLength={1} d="M67 59l6.3 6.5 11.7-12.8" fill="none" stroke={ENCRE} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
  </Page>,
  <>
    <path d="M0 78h120v5a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7z" fill="#C6CAD6" />
    <path d="M48 78h24v1.6a2.4 2.4 0 0 1-2.4 2.4H50.4a2.4 2.4 0 0 1-2.4-2.4z" fill="#A4A9B8" />
    <g className="capot">
      <rect x={6} y={2} width={108} height={76} rx={11} fill={ENCRE} />
      <rect x={12} y={8} width={96} height={64} rx={5} fill="#fff" />
      <Bloc b={[18, 14, 84, 13]} r={5} fill={BLEU} />
      <Bloc b={[18, 32, 25, 34]} r={6} fill={CIEL} />
      <Bloc b={[48, 32, 54, 34]} r={6} fill={JAUNE} />
      <g className="marche">
        <Bloc b={[18, 14, 84, 13]} r={5} fill={VERT} />
        <path d="M56.4 20.8l2.5 2.6 4.7-5.1" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  </>,
];

/** Ce qui bouge dans chaque dessin, une seule fois, quand son étape arrive. */
const GESTES: ((tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => void)[] = [
  (tl, q) => tl
    .from(q(".ligne"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.5, stagger: 0.12, ease: "power3.out" })
    .from(q(".prix"), { scale: 0, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(1.7)" }, "-=0.15"),
  (tl, q) => tl.from(q(".place"), { opacity: 0, scale: 0.86, transformOrigin: "50% 50%", duration: 0.45, stagger: 0.16, ease: "power3.out" }),
  (tl, q) => tl
    .from(q(".pose"), { y: -14, opacity: 0, duration: 0.45, stagger: 0.22, ease: "power3.out" })
    .from(q(".tenu"), { x: 16, y: -20, opacity: 0, duration: 0.7, ease: "power3.out" }),
  (tl, q) => tl
    .from(q(".demande"), { x: 14, y: 14, duration: 0.5, ease: "power3.out" })
    .to(q(".demande"), { opacity: 1, duration: 0.3 }, "<")
    .to(q(".demande"), { opacity: 0, duration: 0.25 }, "+=0.9")
    .from(q(".gauche"), { attr: { width: 42 }, duration: 0.55, ease: "power3.inOut" }, "<0.1")
    .from(q(".droite"), { attr: { x: 63, width: 43 }, duration: 0.55, ease: "power3.inOut" }, "<")
    .fromTo(q(".coche"), { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.35, ease: "power2.out" }),
  (tl, q) => tl
    .from(q(".capot"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, ease: "power3.out" })
    .from(q(".marche"), { opacity: 0, duration: 0.3 }, "+=0.35"),
];

interface Props {
  immobile?: boolean;
  /** Les étapes attendent la fin de la transition. */
  retenue?: boolean;
  className?: string;
}

/** Les cinq étapes, en colonne sur téléphone et en ligne sur ordinateur. */
export const Methode = forwardRef<HTMLElement, Props>(function Methode({ immobile = false, retenue = false, className }, ref) {
  const liste = useRef<HTMLOListElement>(null);
  const attend = useRef(retenue);
  const lancer = useRef<() => void>(() => undefined);

  useGSAP(() => {
    if (immobile) return;
    const etapes = Array.from(liste.current!.children) as HTMLElement[];
    const jeux = etapes.map((etape, i) => {
      const q = gsap.utils.selector(etape);
      const tl = gsap.timeline({ paused: true });
      if (i) tl.from(q(".trait"), { scale: 0, duration: 0.3, ease: "none" });
      tl.from(etape, { y: 30, opacity: 0, duration: 0.55, ease: "power3.out" }, i ? 0.15 : 0);
      const geste = gsap.timeline();
      GESTES[i](geste, q);
      return tl.add(geste, i ? 0.4 : 0.25);
    });
    const vues = new Set<number>();
    let prochaine = 0;
    // Jamais deux départs en même temps : sur ordinateur, les cinq étapes sont à l'écran ensemble.
    lancer.current = () => {
      if (attend.current) return;
      for (const i of Array.from(vues).sort((a, b) => a - b)) {
        const depart = Math.max(gsap.ticker.time, prochaine);
        gsap.delayedCall(depart - gsap.ticker.time, () => jeux[i].play());
        prochaine = depart + 0.35;
        vues.delete(i);
      }
    };
    const ecran = new IntersectionObserver((releves) => {
      for (const { isIntersecting, target } of releves) {
        if (!isIntersecting) continue;
        vues.add(etapes.indexOf(target as HTMLElement));
        ecran.unobserve(target);
      }
      lancer.current();
    }, { threshold: 0.35 });
    etapes.forEach((e) => ecran.observe(e));
    return () => ecran.disconnect();
  }, { scope: liste, dependencies: [immobile] });

  useEffect(() => {
    attend.current = retenue;
    lancer.current();
  }, [retenue]);

  return (
    <section ref={ref} aria-labelledby="methode" className={cn("relative bg-papier pb-24 pt-25 text-encre md:pb-32 md:pt-36", className)}>
      <div className="mx-auto w-[min(30rem,calc(100%-2.5rem))] md:w-[min(60rem,calc(100%-2.5rem))]">
        <h2 id="methode" className="w-fit font-titre text-4xl font-semibold leading-none tracking-[-0.033em] md:text-[3.5rem]">Méthode</h2>
        <ol ref={liste} className="mt-11 md:mt-16 md:grid md:grid-cols-5 md:gap-x-6 lg:gap-x-12">
          {businessInfo.accueil.methode.map(({ nom, phrase }, i) => (
            <li key={nom} className="relative flex gap-6 pb-12 last:pb-0 md:block md:pb-0">
              {i > 0 && (
                <span aria-hidden="true" className="trait absolute -top-[2.125rem] left-[3.6875rem] h-[1.375rem] w-0.5 rounded-full bg-bleu max-lg:md:hidden lg:-left-[2.375rem] lg:top-[3.6rem] lg:h-0.5 lg:w-7" />
              )}
              <svg viewBox="0 0 120 92" aria-hidden="true" className="w-[7.5rem] shrink-0 overflow-visible drop-shadow-[0_5px_9px_rgb(11_31_85/0.1)] md:w-full">
                {DESSINS[i]}
              </svg>
              <div className="pt-0.5 md:pt-6">
                <h3 className="flex items-baseline gap-2 font-titre text-[1.4375rem] font-semibold leading-tight tracking-[-0.026em] max-lg:md:text-xl">
                  <span aria-hidden="true" className="font-sans text-[1.0625rem] tracking-normal text-bleu">{i + 1}</span>
                  {nom}
                </h3>
                <p className="mt-1.5 text-pretty text-[0.96875rem] leading-[1.375rem] text-gris md:mt-2 lg:text-base lg:leading-6">{phrase}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
});
