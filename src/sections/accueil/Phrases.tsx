import { forwardRef } from "react";
import { PHRASE_1, PHRASE_2 } from "./ecriture";

/** Le texte et son rond bleu, vides : `peindre` les remplit. */
export const Mots = forwardRef<HTMLDivElement, { uneLigne: boolean }>(({ uneLigne }, ref) => (
  <>
    <p className="sr-only">
      {PHRASE_1} {PHRASE_2}
    </p>
    <div
      ref={ref}
      aria-hidden="true"
      className="whitespace-nowrap text-center font-titre text-[min(11.54vw,4.5rem)] font-semibold leading-[1.1] tracking-[-0.034em] text-encre md:text-[min(6.17vw,5.75rem)]"
    >
      {(uneLigne ? [0] : [0, 1]).map((i) => (
        <div key={i} className="h-[1.1em]">
          <span />
          <span className="rounded-full bg-bleu" />
        </div>
      ))}
    </div>
  </>
));
Mots.displayName = "Mots";

/** Les deux phrases l'une sous l'autre, pour le visiteur qui a réduit les animations. */
export function PhrasesImmobiles() {
  return (
    <section data-testid="phrases" className="flex flex-col items-center gap-10 px-5 py-32 text-center">
      {[PHRASE_1, PHRASE_2].map((phrase) => (
        <p key={phrase} className="text-balance font-titre text-[min(11.54vw,4rem)] font-semibold leading-[1.1] tracking-[-0.034em] text-encre">
          {phrase.slice(0, -1)}
          <span className="text-bleu">.</span>
        </p>
      ))}
    </section>
  );
}
