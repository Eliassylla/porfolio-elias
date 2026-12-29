import { businessInfo } from "@/data/business";
import { bz } from "@/lib/motion-curves";
import { borne } from "./courbes";

export const [PHRASE_1, PHRASE_2] = businessInfo.accueil.phrases;
const COUPES = [
  ["Moins de tâches", "répétitives."],
  ["Plus de temps", "pour vos clients."],
];

// Le mouvement « Étape 1 » de la vidéo ChatGPT d'Elias : le texte s'écrit par salves, le rond
// le suit, revient l'effacer en deux temps, puis la seconde phrase s'écrit en grandissant.
const SALVE = bz(0.36, 0, 0.63, 1);
const EFFACE_1 = bz(0.175, 0, 0.57, 1);
const EFFACE_2 = bz(0.397, 0, 0.833, 1);
const GRANDIT = bz(0.333, 0, 0.667, 1);
const F = 1 / 30;
const T1 = 0.78;
const N1 = PHRASE_1.length;
const N2 = PHRASE_2.length;
const E0 = T1 + 24 * F + 1.15;
const S0 = E0 + 15 * F;
export const FIN = S0 + 36 * F;

type Cle = [temps: number, lettres: number, courbe?: (p: number) => number];
const CLES_1: Cle[] = [[T1, 0], [T1 + 12 * F, 15, SALVE], [T1 + 24 * F, N1, SALVE], [E0, N1], [E0 + 7 * F, Math.round(N1 * 0.42), EFFACE_1], [S0, 0, EFFACE_2]];
const CLES_2: Cle[] = [[S0, 0], [S0 + 12 * F, 13, SALVE], [S0 + 22 * F, 21, SALVE], [FIN, N2, SALVE]];

function lettres(cles: Cle[], t: number) {
  if (t <= cles[0][0]) return cles[0][1];
  for (let i = 1; i < cles.length; i++) {
    const [ta, na] = cles[i - 1], [tb, nb, courbe] = cles[i];
    if (t <= tb) return Math.floor(na + (nb - na) * (courbe ? courbe((t - ta) / (tb - ta)) : 0) + 1e-6);
  }
  return cles[cles.length - 1][1];
}

/** Lettres visibles, ligne par ligne, et taille du texte à l'instant t. */
export function etatPhrases(t: number, uneLigne: boolean) {
  const premiere = t < S0;
  const n = premiere ? lettres(CLES_1, t) : lettres(CLES_2, t);
  const texte = (premiere ? PHRASE_1 : PHRASE_2).slice(0, n);
  const coupe = COUPES[premiere ? 0 : 1][0].length;
  const vues = uneLigne ? [texte] : [texte.slice(0, coupe), texte.slice(coupe + 1)];
  return {
    lignes: vues,
    rond: premiere ? (vues[1] ? 1 : 0) : -1,
    taille: premiere ? 1 : (62 / 74) * (1 + 0.25 * GRANDIT(borne((t - S0) / (9 * F)))),
  };
}
