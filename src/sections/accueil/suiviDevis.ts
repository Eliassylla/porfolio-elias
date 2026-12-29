import gsap from "gsap";
import { sortir } from "./passage";

type Teinte = { encre: string; fond: string };
export const COLONNES: { nom: string; teinte: Teinte }[] = [
  { nom: "À envoyer", teinte: { encre: "#1D4FD7", fond: "#E4ECFF" } },
  { nom: "Envoyé", teinte: { encre: "#9A5200", fond: "#FFEFD6" } },
  { nom: "Signé", teinte: { encre: "#0B7A3B", fond: "#E3F6EA" } },
];

type Pose = [x: number, y: number, l: number, h: number, angle: number];
interface Postit {
  ecrit: string[];
  papier: string;
  nom: string;
  montant: string;
  /** Sa place dans le suivi : colonne, rang. */
  place: [number, number];
  tel: Pose;
  ordi: Pose;
}
/** Le dernier est dessiné par-dessus les autres : c'est lui que le curseur déplace. */
export const POSTITS: Postit[] = [
  { ecrit: ["Rappeler", "Petit !!"], papier: "#FFD9B0", nom: "Petit", montant: "300 €", place: [0, 0], tel: [186, 190, 122, 122, -4], ordi: [606, 82, 124, 132, 4] },
  { ecrit: ["Leroy", "640 ?"], papier: "#CFE3FF", nom: "Leroy", montant: "640 €", place: [0, 1], tel: [234, 48, 98, 108, -2], ordi: [320, 62, 124, 132, -3] },
  { ecrit: ["Martin", "devis", "parti ?"], papier: "#FFC9D6", nom: "Martin", montant: "850 €", place: [1, 0], tel: [126, 28, 98, 108, 3], ordi: [174, 134, 124, 132, 3] },
  { ecrit: ["Bernard", "c'est OK !"], papier: "#D5F2C4", nom: "Bernard", montant: "2 400 €", place: [2, 0], tel: [50, 194, 122, 122, 4], ordi: [462, 138, 124, 132, -4] },
  { ecrit: ["Dupont", "1200 € ?"], papier: "#FFE98A", nom: "Dupont", montant: "1 200 €", place: [1, 1], tel: [18, 46, 98, 108, -5], ordi: [32, 72, 124, 132, -5] },
];
/** De gauche à droite. */
const RANG = [4, 2, 1, 3, 0];
const GLISSE = POSTITS.length - 1;
const ARRIVEE: [number, number] = [2, 1];

export const TEL = { x: [18, 126, 234], y: 128, l: 98, h: 90, pas: 100, tete: 110, corpsTete: 14, corps: 16.5, interligne: 21, nom: [13, 31, 15.5], montant: [13, 54, 15], coin: 18 };
export const ORDI = { x: [40, 272, 504], y: 122, l: 216, h: 86, pas: 98, tete: 106, corpsTete: 16, corps: 18.5, interligne: 24, nom: [18, 35, 18], montant: [18, 61, 17], coin: 21 };

/** Le coin haut gauche d'une feuille tournée autour de son centre. */
function coin([x, y, l, h, angle]: Pose) {
  const a = (angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return { x: x + l / 2 - (c * l) / 2 + (s * h) / 2, y: y + h / 2 - (s * l) / 2 - (c * h) / 2, rotation: angle };
}

/** De quoi sortir de la carte, sur tous les écrans. */
const HAUTEUR = 380;

/** Les post-it arrivent, puis chacun file dans sa colonne et devient un devis ; le curseur en glisse un dans « Signé ». */
export function raconterPostits(tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, tel: boolean) {
  const m = tel ? TEL : ORDI;
  const place = ([c, r]: [number, number]) => ({ x: m.x[c], y: m.y + r * m.pas });
  gsap.set(q("[class^=sq-], .tete, .colonnes, .trou, .curseur, [class^=devis-]"), { autoAlpha: 0 });
  POSTITS.forEach((p, i) => {
    const pose = coin(tel ? p.tel : p.ordi);
    const elan = i % 2 ? 16 : -16;
    gsap.set(q(`.papier-${i}`), { ...pose, svgOrigin: "0 0", autoAlpha: 1 });
    // Ils montent du bas de la carte et se posent, un peu de travers.
    tl.fromTo(q(`.papier-${i}`), { y: pose.y + HAUTEUR, rotation: pose.rotation + elan }, { y: pose.y, rotation: pose.rotation, duration: 0.85, ease: "back.out(1.15)" }, RANG[i] * 0.09);
  });
  const t = 2.6;
  tl.to(q(".tete, .colonnes"), { autoAlpha: 1, duration: 0.35 }, t + 0.25);
  POSTITS.forEach((p, i) => {
    // Sur téléphone, ceux du bas partent les premiers : ils libèrent la place des autres.
    const d = t + (tel ? i : RANG[i]) * 0.2;
    tl.to(q(`.pli-${i}`), { autoAlpha: 0, duration: 0.15 }, d)
      .to(q(`.papier-${i}`), { ...place(p.place), rotation: 0, duration: 0.7, ease: "power3.inOut" }, d)
      .to(q(`.ecrit-${i}`), { autoAlpha: 0, duration: 0.2 }, d + 0.35)
      .to(q(`.feuille-${i}`), { attr: { width: m.l, height: m.h, rx: 18 }, fill: COLONNES[p.place[0]].teinte.fond, duration: 0.45, ease: "power2.inOut" }, d + 0.35)
      .to(q(`.devis-${i}`), { autoAlpha: 1, duration: 0.25 }, d + 0.58);
  });
  // On s'en sert tout de suite : le devis de Dupont est signé, on le glisse dans sa colonne.
  const u = t + 1.9;
  const depart = place(POSTITS[GLISSE].place), fin = place(ARRIVEE);
  const prise = { x: m.l * 0.68, y: m.h * 0.66 };
  const signe = COLONNES[ARRIVEE[0]].teinte;
  tl.set(q(".curseur"), { x: depart.x + prise.x + 40, y: depart.y + prise.y + 44 }, u)
    .to(q(".curseur"), { autoAlpha: 1, duration: 0.2 }, u + 0.05)
    .to(q(".curseur"), { x: depart.x + prise.x, y: depart.y + prise.y, duration: 0.55, ease: "power3.inOut" }, u + 0.1)
    .to(q(".curseur"), { scale: 0.86, duration: 0.1, transformOrigin: "0 0" }, u + 0.75)
    .to(q(".trou"), { autoAlpha: 1, duration: 0.2 }, u + 0.9)
    .to(q(`.papier-${GLISSE}`), { rotation: 4, duration: 0.25, ease: "power2.out" }, u + 0.85)
    .to(q(`.papier-${GLISSE}`), { x: fin.x, duration: 0.95, ease: "power2.inOut" }, u + 0.95)
    .to(q(".curseur"), { x: fin.x + prise.x, duration: 0.95, ease: "power2.inOut" }, u + 0.95)
    .to(q(`.papier-${GLISSE}`), { rotation: 0, duration: 0.25, ease: "power2.inOut" }, u + 1.8)
    .to(q(".curseur"), { scale: 1, duration: 0.12, transformOrigin: "0 0" }, u + 2)
    .to(q(".trou"), { autoAlpha: 0, duration: 0.2 }, u + 2)
    .to(q(`.feuille-${GLISSE}`), { fill: signe.fond, duration: 0.25 }, u + 2)
    .to(q(`.devis-${GLISSE}`), { fill: signe.encre, duration: 0.25 }, u + 2);
}

export function viderPostits(tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, t: number) {
  tl.to(q(".curseur"), { autoAlpha: 0, duration: 0.25 }, t);
  // De haut en bas : l'en-tête, le premier rang, puis le second.
  sortir(tl, [".tete", ".colonnes", ".papier-0", ".papier-2", ".papier-3", ".papier-1", ".papier-4"].map((c) => q(c)), HAUTEUR, t);
}
