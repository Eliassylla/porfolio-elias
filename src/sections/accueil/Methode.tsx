import { forwardRef, useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { businessInfo } from "@/data/business";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const BLEU = "#1D5BFF", VERT = "#12A150", ENCRE = "#111114", FILET = "#E4E4EA";

type Boite = [number, number, number, number];
const TETE: Boite = [14, 14, 92, 18], GAUCHE: Boite = [14, 39, 42, 39], DROITE: Boite = [63, 39, 43, 39];

const Bloc = ({ b: [x, y, width, height], fill, nom, r = 8 }: { b: Boite; fill: string; nom?: string; r?: number }) => (
  <rect className={nom} {...{ x, y, width, height, fill }} rx={r} />
);
/** L'emplacement prévu, encore vide. */
const Place = ({ b: [x, y, l, h] }: { b: Boite }) => (
  <rect className="place" x={x + 0.8} y={y + 0.8} width={l - 1.6} height={h - 1.6} rx={8} fill="none" stroke="#A9B4D0" strokeWidth={1.6} strokeDasharray="4 3.4" />
);
const Coche = ({ x, y, r, c, e }: { x: number; y: number; r: number; c: string; e: number }) => (
  <path className="coche" d={`M${x - r} ${y}l${r * 0.7} ${r * 0.72} ${r * 1.3}-${r * 1.42}`} fill="none" stroke={c} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round" />
);
/** Les flèches qui tournent : ce cas se corrige encore. */
const Tour = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={BLEU} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <g className="tour">
      <path d="M-4.6-1a4.6 4.6 0 0 1 8-2.5M4.6 1a4.6 4.6 0 0 1-8 2.5" />
      <path d="M3.9-5.8v3.3H.6M-3.9 5.8V2.5h3.3" />
    </g>
  </g>
);
const Page = ({ children }: { children: ReactNode }) => (
  <>
    <rect width={120} height={92} rx={16} fill="#fff" />
    {children}
  </>
);

/** Un dessin par étape : le prix écrit, le plan, l'avancement, les cas vérifiés, l'outil prêt. */
const DESSINS: ReactNode[] = [
  <Page>
    <Bloc nom="ligne" b={[14, 16, 52, 8]} r={4} fill="#C9C9D3" />
    <Bloc nom="ligne" b={[14, 32, 92, 6]} r={3} fill={FILET} />
    <Bloc nom="ligne" b={[14, 44, 80, 6]} r={3} fill={FILET} />
    <g className="prix">
      <Bloc b={[14, 62, 44, 16]} fill={BLEU} />
      <text x={36} y={74} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#fff">Prix</text>
    </g>
  </Page>,
  <Page><Place b={TETE} /><Place b={GAUCHE} /><Place b={DROITE} /></Page>,
  <Page>
    <text className="part font-titre" x={14} y={50} fontSize={36} fontWeight={600} letterSpacing={-1.1} fill={ENCRE}>70 %</text>
    <Bloc b={[14, 64, 92, 10]} r={5} fill={FILET} />
    <Bloc nom="barre" b={[14, 64, 64.4, 10]} r={5} fill={BLEU} />
  </Page>,
  <Page>
    {[60, 48, 56].map((l, i) => (
      <g key={l} className="cas" transform={`translate(0 ${12 + i * 25})`}>
        <Bloc b={[14, 0, 18, 18]} r={6} fill={i < 2 ? "#D9F2E3" : "#E9EFFF"} />
        {i < 2 ? <Coche x={23} y={9} r={4.2} c={VERT} e={2.4} /> : <Tour x={23} y={9} />}
        <Bloc nom="trace" b={[40, 5.5, l, 7]} r={3.5} fill="#D5D5DE" />
      </g>
    ))}
  </Page>,
  <>
    <rect width={120} height={92} rx={16} fill={BLEU} />
    <circle className="rond" cx={60} cy={46} r={23} fill="#fff" />
    <Coche x={60} y={47} r={10} c={BLEU} e={4.4} />
  </>,
];

/** Ce qui bouge dans chaque dessin, une seule fois, quand son étape arrive. */
const GESTES: ((tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => void)[] = [
  (tl, q) => tl
    .from(q(".ligne"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.5, stagger: 0.12, ease: "power3.out" })
    .from(q(".prix"), { scale: 0, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(1.7)" }, "-=0.15"),
  (tl, q) => tl.from(q(".place"), { opacity: 0, scale: 0.86, transformOrigin: "50% 50%", duration: 0.45, stagger: 0.16, ease: "power3.out" }),
  (tl, q) => {
    const part = q(".part")[0];
    const n = { p: 0 };
    tl.set(part, { textContent: "0 %" }, 0)
      .to(n, { p: 70, duration: 1.3, ease: "power2.inOut", onUpdate: () => { part.textContent = `${Math.round(n.p)} %`; } }, 0)
      .from(q(".barre"), { attr: { width: 0 }, duration: 1.3, ease: "power2.inOut" }, 0);
  },
  (tl, q) => tl
    .from(q(".trace"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.45, stagger: 0.14, ease: "power3.out" })
    .from(q(".coche"), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.28, ease: "back.out(2)" }, "-=0.1")
    .from(q(".tour"), { rotation: -360, transformOrigin: "50% 50%", duration: 1.1, ease: "power2.inOut" }, "<"),
  (tl, q) => tl
    .from(q(".rond"), { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(1.6)" })
    .from(q(".coche"), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, ease: "back.out(2)" }, "-=0.15"),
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
