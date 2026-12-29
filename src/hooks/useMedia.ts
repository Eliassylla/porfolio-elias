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
export const MOINS_D_ANIMATIONS = "(prefers-reduced-motion: reduce)";
