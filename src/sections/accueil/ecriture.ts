import { businessInfo } from "@/data/business";
import { bz } from "@/lib/motion-curves";
import { borne } from "./courbes";

export const [PHRASE_1, PHRASE_2] = businessInfo.accueil.phrases;
// Le point final n'est pas dans le texte : c'est le rond bleu, une fois posé.
const COUPES = [
  ["Moins de tâches", "répétitives"],
  ["Plus de temps", "pour vos clients"],
];

// Le mouvement « Étape 1 » de la vidéo ChatGPT d'Elias, en boucle : le rond écrit la phrase par
// salves, devient son point final, puis grossit et l'efface en deux temps.
const SALVE = bz(0.36, 0, 0.63, 1);
const EFFACE_1 = bz(0.175, 0, 0.57, 1);
const EFFACE_2 = bz(0.397, 0, 0.833, 1);
const GRANDIT = bz(0.333, 0, 0.667, 1);
const F = 1 / 30;
const POSE = 7 * F;
const N1 = PHRASE_1.length - 1;
const N2 = PHRASE_2.length - 1;
/** La première phrase commence à s'écrire. */
export const DEBUT = 0.78;
const P1 = DEBUT + 24 * F;
const E1 = P1 + 1.3;
const S0 = E1 + 15 * F;
/** La seconde phrase est écrite. */
export const FIN = S0 + 36 * F;
const E2 = FIN + 1.9;
/** La seconde est effacée : même image qu'à DEBUT, la boucle peut repartir. */
export const RETOUR = E2 + 15 * F;

const PETITE = 62 / 74;
const GRANDE = PETITE * 1.25;

type Cle = [temps: number, lettres: number, courbe?: (p: number) => number];
const CLES_1: Cle[] = [[DEBUT, 0], [DEBUT + 12 * F, 15, SALVE], [P1, N1, SALVE], [E1, N1], [E1 + 7 * F, Math.round(N1 * 0.42), EFFACE_1], [S0, 0, EFFACE_2]];
const CLES_2: Cle[] = [[S0, 0], [S0 + 12 * F, 13, SALVE], [S0 + 22 * F, 21, SALVE], [FIN, N2, SALVE], [E2, N2], [E2 + 7 * F, Math.round(N2 * 0.42), EFFACE_1], [RETOUR, 0, EFFACE_2]];

function lettres(cles: Cle[], t: number) {
  if (t <= cles[0][0]) return cles[0][1];
  for (let i = 1; i < cles.length; i++) {
    const [ta, na] = cles[i - 1], [tb, nb, courbe] = cles[i];
    if (t <= tb) return Math.floor(na + (nb - na) * (courbe ? courbe((t - ta) / (tb - ta)) : 0) + 1e-6);
  }
  return cles[cles.length - 1][1];
}

const passe = (t: number, a: number, b: number) => GRANDIT(borne((t - a) / (b - a)));

/** Lettres visibles ligne par ligne, ligne du rond, rond posé en point final (0 à 1) et taille. */
export function etatPhrases(t: number, uneLigne: boolean) {
  const premiere = t < S0;
  const n = premiere ? lettres(CLES_1, t) : lettres(CLES_2, t);
  const texte = (premiere ? PHRASE_1 : PHRASE_2).slice(0, n);
  const coupe = COUPES[premiere ? 0 : 1][0].length;
  const lignes = uneLigne ? [texte] : [texte.slice(0, coupe), texte.slice(coupe + 1)];
  const [ecrite, efface] = premiere ? [P1, E1] : [FIN, E2];
  return {
    lignes,
    rond: lignes[1] ? 1 : 0,
    point: passe(t, ecrite, ecrite + POSE) - passe(t, efface - POSE, efface),
    taille: premiere
      ? 1 - (1 - PETITE) * passe(t, E1 + 7 * F, S0)
      : PETITE + (GRANDE - PETITE) * passe(t, S0, S0 + 9 * F) - (GRANDE - 1) * passe(t, E2 + 7 * F, RETOUR),
  };
}
