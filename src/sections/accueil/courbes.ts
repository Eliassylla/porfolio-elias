import { bz } from "@/lib/motion-curves";

// Courbes des dessins validés (film de l'introduction, 27 et 28 décembre 2026).
export const LISSE = bz(0.45, 0.05, 0.55, 0.95);
export const SORTIE = bz(0.23, 1, 0.32, 1);
export const ELAN = bz(0.77, 0, 0.175, 1);
export const ENTREE_CURSEUR = bz(0.08, 0.85, 0.12, 0.91);
export const SORTIE_CURSEUR = bz(0.47, 0, 0.1, 1);

export const borne = (x: number) => Math.max(0, Math.min(1, x));

/** Place de la lueur dans un squelette, de -0,35 à 1,35 fois la largeur, toutes les 1,6 s. */
export function lueur(t: number) {
  const q = (t % 1.6) / 1.2;
  return q < 1 ? -0.35 + 1.7 * LISSE(q) : 1.35;
}
