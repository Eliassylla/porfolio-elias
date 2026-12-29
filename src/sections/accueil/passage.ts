// Le passage d'un exemple au suivant, comme dans une vidéo : tout sort par le haut, un élément
// après l'autre, puis les nouveaux montent du bas et se posent. La carte coupe ce qui dépasse.

type Cible = Element[];

/** De quoi sortir de la carte, sur tous les écrans. */
export const HAUTEUR = 380;

export function sortir(tl: gsap.core.Timeline, cibles: Cible[], hauteur: number, debut: number) {
  cibles.forEach((c, i) => tl.to(c, { y: `-=${hauteur}`, duration: 0.5, ease: "power3.in" }, debut + i * 0.05));
}

export function entrer(tl: gsap.core.Timeline, cibles: Cible[], hauteur: number, debut: number) {
  cibles.forEach((c, i) => tl.fromTo(c, { y: hauteur }, { y: 0, duration: 0.85, ease: "expo.out" }, debut + i * 0.07));
}
