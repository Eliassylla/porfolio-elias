import { useCallback, useSyncExternalStore } from "react";

/** Suit une requête CSS, par exemple `useMedia("(min-width: 768px)")`. */
export function useMedia(requete: string) {
  const abonner = useCallback(
    (avertir: () => void) => {
      const media = window.matchMedia(requete);
      media.addEventListener("change", avertir);
      return () => media.removeEventListener("change", avertir);
    },
    [requete],
  );
  return useSyncExternalStore(abonner, () => window.matchMedia(requete).matches);
}

export const ORDINATEUR = "(min-width: 768px)";
/** Assez grand pour retenir le scroll : un téléphone couché ne compte pas. */
export const GRAND_ECRAN = "(min-width: 768px) and (min-height: 600px)";
/** La page y est retenue le temps de la transition vers Services. */
export const TELEPHONE_DEBOUT = "(max-width: 767px) and (orientation: portrait)";
export const MOINS_D_ANIMATIONS = "(prefers-reduced-motion: reduce)";
