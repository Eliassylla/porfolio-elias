import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Ce qui bouge dans chaque dessin quand son étape arrive. */
const GESTES: ((tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => void)[] = [
  (tl, q) => tl
    .from(q(".ligne"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.5, stagger: 0.12, ease: "power3.out" })
    .from(q(".prix"), { scale: 0, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(1.7)" }, "-=0.15"),
  (tl, q) => tl.from(q(".place"), { opacity: 0, scale: 0.86, transformOrigin: "50% 50%", duration: 0.45, stagger: 0.16, ease: "power3.out" }),
  (tl, q) => {
    const part = q(".part")[0];
    const n = { p: 0 };
    // Écrit d'avance : un `set` ne jouerait qu'après l'arrivée du dessin, et on lirait « 70 % » un instant.
    part.textContent = "0 %";
    tl.to(n, { p: 70, duration: 0.8, ease: "power2.inOut", onUpdate: () => { part.textContent = `${Math.round(n.p)} %`; } }, 0)
      .from(q(".barre"), { attr: { width: 0 }, duration: 0.8, ease: "power2.inOut" }, 0);
  },
  (tl, q) => tl
    .from(q(".trace"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.35, stagger: 0.1, ease: "power3.out" })
    .from(q(".coche"), { scale: 0, transformOrigin: "50% 50%", duration: 0.3, stagger: 0.2, ease: "back.out(2)" }, "-=0.1")
    .from(q(".tour"), { rotation: -360, transformOrigin: "50% 50%", duration: 0.7, ease: "power2.inOut" }, "<"),
  (tl, q) => tl
    .from(q(".rond"), { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(1.6)" })
    .from(q(".coche"), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, ease: "back.out(2)" }, "-=0.15"),
];

/**
 * Les étapes arrivent l'une après l'autre, dans le sens du scroll, et repartent quand on remonte. Le scroll
 * dit laquelle on regarde ; elle finit toujours son geste, et deux étapes n'arrivent jamais ensemble.
 * `retenir` garde la page en place le temps des étapes visibles d'un coup : `pin` sur ordinateur, `sticky`
 * sur téléphone, où la réserve qui suit la section fait la distance. Les autres attendent d'être à l'écran.
 * À appeler dans un `useGSAP`, après les autres sections qui retiennent la page.
 */
export function conduireEtapes(section: HTMLElement, retenir: "pin" | "sticky" | false) {
  const etapes = Array.from(section.querySelectorAll<HTMLElement>("li"));
  const enLigne = etapes[1].offsetTop === etapes[0].offsetTop;
  const tl = gsap.timeline({ paused: true });
  const fins = [0];
  etapes.forEach((etape, i) => {
    const q = gsap.utils.selector(etape);
    const geste = gsap.timeline();
    GESTES[i](geste, q);
    const t = tl.duration() + (i ? 0.2 : 0);
    // Le trait part de l'étape d'avant et amène la suivante, dans le même sens.
    if (i) tl.from(q(".trait"), { [enLigne ? "scaleX" : "scaleY"]: 0, transformOrigin: enLigne ? "0 50%" : "50% 0", duration: 0.25, ease: "power2.out" }, t - 0.2);
    tl.from(q(".dessin"), { [enLigne ? "x" : "y"]: -26, scale: 0.92, opacity: 0, duration: 0.5, ease: "power3.out" }, t)
      .from(q(".texte"), { y: 14, opacity: 0, duration: 0.45, ease: "power3.out" }, t + 0.12)
      .add(geste, t + 0.22);
    fins.push(tl.duration());
  });

  const reserve = section.nextElementSibling as HTMLElement | null;
  let seuils: number[] = [];
  let tenue = 0;
  // Gardée jusqu'à la mesure suivante : quand la barre d'adresse se replie, l'écran grandit sans que
  // ScrollTrigger ne remesure, et relire la hauteur au scroll ferait manquer les dernières étapes.
  let H = 0;
  const mesurer = () => {
    H = window.innerHeight;
    // Une étape compte comme visible quand un peu plus de la moitié de son dessin est à l'écran.
    const bas = etapes.map((e) => e.offsetTop + 60);
    const nb = retenir ? bas.filter((y) => y <= H).length : 0;
    if (retenir === "sticky") reserve!.style.height = `${nb * 26}svh`;
    tenue = retenir === "sticky" ? reserve!.offsetHeight : nb * 260;
    seuils = bas.map((y, i) => (i < nb ? 6 + (i * tenue) / nb : tenue + y - H));
  };
  mesurer();

  let voulue = 0;
  const aller = (d: number, net = false) => {
    const k = seuils.filter((s) => d >= s).length;
    if (net) {
      gsap.killTweensOf(tl);
      tl.time(fins[k]);
    } else if (k !== voulue) {
      // En retard de plusieurs étapes, elles s'enchaînent plus vite, mais toujours une par une.
      const retard = Math.abs(fins[k] - tl.time());
      gsap.to(tl, { time: fins[k], duration: retard / Math.min(2.6, (k < voulue ? 1.6 : 1) + 0.3 * retard), ease: "none", overwrite: true });
    }
    voulue = k;
  };

  ScrollTrigger.create({
    trigger: section.parentElement,
    // Avant que la section soit en haut, la distance est négative.
    start: () => `top ${H}px`,
    end: () => `+=${H + Math.max(tenue, seuils[seuils.length - 1]) + 10}`,
    onUpdate: (s) => aller(s.progress * (s.end - s.start) - H),
    onRefreshInit: mesurer,
    onRefresh: (s) => aller(s.progress * (s.end - s.start) - H, true),
  });
  if (retenir === "pin") ScrollTrigger.create({ trigger: section, start: "top top", end: () => `+=${tenue}`, pin: section });
  return () => gsap.killTweensOf(tl);
}
