import { etatPhrases } from "./ecriture";

const melange = (a: number, b: number, p: number) => a + (b - a) * p;

/** Pose l'image de l'instant t dans `Mots`. */
export function peindre(bloc: HTMLElement, t: number, uneLigne: boolean) {
  const { lignes, rond, point, taille } = etatPhrases(t, uneLigne);
  Array.from(bloc.children).forEach((rang, i) => {
    const [texte, bille] = Array.from(rang.children) as HTMLElement[];
    const vue = lignes[i] ?? "";
    if (texte.textContent !== vue) texte.textContent = vue;
    const s = bille.style;
    s.display = rond === i ? "inline-block" : "none";
    if (rond !== i) return;
    // Gros, il suit l'écriture ; petit, il est le point final.
    s.width = s.height = `${melange(0.6316, 0.15, point)}em`;
    s.marginLeft = vue ? `${melange(0.184, 0.05, point)}em` : "0";
    s.verticalAlign = `${melange(0.039, 0, point)}em`;
  });
  bloc.style.transform = `scale(${taille.toFixed(4)})`;
}
