/** Toute la carte est le bouton : une boucle sans fin doit pouvoir s'arrêter (WCAG 2.2.2). */
export function Pause({ nom, enPause, basculer }: { nom: string; enPause: boolean; basculer: () => void }) {
  return (
    <button
      type="button"
      onClick={basculer}
      aria-label={enPause ? `Reprendre l'animation ${nom}` : `Mettre l'animation ${nom} en pause`}
      className="absolute inset-0 rounded-[28px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-bleu md:rounded-[35px]"
    />
  );
}
