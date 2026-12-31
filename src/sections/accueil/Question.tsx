import { useEffect, useRef, useState } from "react";
import { businessInfo } from "@/data/business";
import { openBookingDialog } from "@/hooks/useBookingDialog";
import { cn } from "@/lib/utils";

const { titre, choix, autre } = businessInfo.accueil.question;

/** Une question, quatre réponses : chacune ouvre le formulaire, avec le problème déjà écrit. */
export function Question() {
  const liste = useRef<HTMLUListElement>(null);
  const [arrivee, setArrivee] = useState(false);

  // Les réponses montent l'une après l'autre quand la liste entre dans l'écran, une seule fois.
  useEffect(() => {
    const ecran = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setArrivee(true);
      ecran.disconnect();
    }, { rootMargin: "0px 0px -15% 0px" });
    ecran.observe(liste.current!);
    return () => ecran.disconnect();
  }, []);

  return (
    <section aria-labelledby="question" className="flex flex-col justify-center bg-nuit pb-16 pt-28 text-white md:min-h-[calc(100svh-7.25rem)] md:pb-20 md:pt-32">
      <div className="mx-auto w-[min(30rem,calc(100%-2.5rem))] md:w-[min(60rem,calc(100%-2.5rem))]">
        {/* Le corps suit la largeur : deux lignes entières sur téléphone, une seule ensuite. */}
        <h2
          id="question"
          className="font-titre text-[min(2.125rem,calc((100vw-2.5rem)/10.1))] font-semibold leading-[1.22] tracking-[-0.034em] md:text-[min(3.5rem,calc((100vw-2.5rem)/16.6))] md:leading-none"
        >
          {titre.map((ligne, i) => (
            <span key={ligne} className="block whitespace-nowrap md:inline">
              {i > 0 && " "}
              {ligne}
            </span>
          ))}
        </h2>
        <ul ref={liste} className="mt-9 grid gap-2.5 md:mt-14 md:grid-cols-2 md:gap-4">
          {[...choix, autre].map((reponse, i) => (
            <li
              key={reponse}
              style={{ transitionDelay: `${i * 70}ms` }}
              className={cn(
                "transition-[opacity,translate] duration-500 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none",
                !arrivee && "translate-y-8 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100",
              )}
            >
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => openBookingDialog(reponse === autre ? "" : reponse)}
                className="flex h-[4.125rem] w-full items-center justify-between gap-4 rounded-[20px] bg-white pl-6 pr-[1.625rem] text-left text-lg font-semibold text-encre transition-[background-color,color,scale] duration-200 hover:bg-bleu hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bleu focus-visible:ring-offset-2 focus-visible:ring-offset-nuit active:scale-[0.985] active:bg-bleu active:text-white md:h-[5.25rem] md:text-[1.375rem]"
              >
                {reponse}
                <svg viewBox="0 0 19 17" aria-hidden="true" className="w-[19px] shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 8.5h15M10.8 2l6.2 6.5-6.2 6.5" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
