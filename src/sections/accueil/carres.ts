// La transition en carrés de la vidéo ChatGPT d'Elias (« Square Reveal », étape 4) : une grille
// qui part du haut vers le bas, chaque carré s'allume, puis laisse voir ce qu'il y a derrière.

const DESCENTE = 0.7;
const HASARD = 0.22;
const ECLAT = 0.15;

interface Carre { x: number; y: number; seuil: number; teinte: number }
export interface Grille { cote: number; carres: Carre[] }

/** Tirage toujours identique : la transition est la même à chaque passage. */
function tirage(graine: number) {
  let a = graine;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

export function grille(largeur: number, hauteur: number, colonnes: number): Grille {
  const cote = largeur / colonnes;
  const rangs = Math.ceil(hauteur / cote);
  const hasard = tirage(11);
  const carres: Carre[] = [];
  for (let r = 0; r < rangs; r++) {
    for (let c = 0; c < colonnes; c++) {
      const seuil = (r / Math.max(1, rangs - 1)) * DESCENTE + hasard() * HASARD;
      carres.push({ x: c * cote, y: r * cote, seuil, teinte: Math.floor(hasard() * 3) });
    }
  }
  return { cote, carres };
}

/** À l'avancée p (0 à 1) : les carrés encore en place, et ceux qui s'allument, par couleur. */
export function decouper({ cote, carres }: Grille, p: number) {
  const avancee = p * (DESCENTE + HASARD + ECLAT + 0.01);
  const c = (cote + 0.6).toFixed(1); // un rien de recouvrement, pour ne pas voir de filets
  let reste = "";
  const eclats = ["", "", ""];
  for (const { x, y, seuil, teinte } of carres) {
    const d = avancee - seuil;
    if (d >= ECLAT) continue;
    const trace = `M${x.toFixed(1)} ${y.toFixed(1)}h${c}v${c}h-${c}z`;
    if (d <= 0) reste += trace;
    else eclats[teinte] += trace;
  }
  return { reste, eclats };
}
