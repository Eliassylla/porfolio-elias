import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GRAND_ECRAN, MOINS_D_ANIMATIONS, ORDINATEUR, useMedia } from "@/hooks/useMedia";
import { FIN, PHRASE_1, PHRASE_2, etatPhrases } from "./ecriture";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Chaque version est un composant à part : quand la fenêtre change de taille, React démonte le
 * composant, donc GSAP rend la section à sa place avant que React ne la retire.
 */
export function Phrases() {
  const uneLigne = useMedia(ORDINATEUR);
  const retenues = useMedia(GRAND_ECRAN);
  const immobile = useMedia(MOINS_D_ANIMATIONS);
  if (immobile) return <PhrasesImmobiles />;
  return <PhrasesAnimees key={`${uneLigne}-${retenues}`} uneLigne={uneLigne} retenues={retenues} />;
}

function PhrasesImmobiles() {
  return (
    <section data-testid="phrases" className="flex flex-col items-center gap-10 px-5 py-32 text-center">
      {[PHRASE_1, PHRASE_2].map((phrase) => (
        <p key={phrase} className="text-balance font-titre text-[min(11.54vw,4rem)] font-semibold leading-[1.1] tracking-[-0.034em] text-encre">
          {phrase}
        </p>
      ))}
    </section>
  );
}

function PhrasesAnimees({ uneLigne, retenues }: { uneLigne: boolean; retenues: boolean }) {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const bloc = scene.current!;
    const rangs = Array.from(bloc.children) as HTMLElement[];
    const rendre = (t: number) => {
      const { lignes, rond, taille } = etatPhrases(t, uneLigne);
      rangs.forEach((rang, i) => {
        const [texte, point] = Array.from(rang.children) as HTMLElement[];
        const vue = lignes[i] ?? "";
        if (texte.textContent !== vue) texte.textContent = vue;
        point.style.display = rond === i ? "inline-block" : "none";
        point.style.marginLeft = vue ? "0.184em" : "0";
      });
      bloc.style.transform = `scale(${taille.toFixed(4)})`;
    };
    const horloge = { t: 0.6 };
    rendre(horloge.t);
    const suite = { ease: "none", onUpdate: () => rendre(horloge.t) };

    if (retenues) {
      // Retenue : c'est le scroll du visiteur qui écrit, dans les deux sens.
      gsap.to(horloge, {
        ...suite,
        t: FIN + 0.9,
        scrollTrigger: { trigger: section.current, start: "top top", end: "+=1700", pin: true, scrub: true },
      });
    } else {
      // Libre : le texte s'écrit tout seul et la page suit le doigt.
      gsap.to(horloge, {
        ...suite,
        t: FIN,
        duration: FIN - 0.6,
        scrollTrigger: { trigger: section.current, start: "top 45%", once: true },
      });
    }
  }, { scope: section });

  return (
    <section
      ref={section}
      data-testid="phrases"
      className="flex h-svh items-center justify-center overflow-hidden pb-[78px] md:pb-0"
    >
      <p className="sr-only">
        {PHRASE_1} {PHRASE_2}
      </p>
      <div
        ref={scene}
        aria-hidden="true"
        className="whitespace-nowrap text-center font-titre text-[min(11.54vw,4.5rem)] font-semibold leading-[1.1] tracking-[-0.034em] text-encre md:text-[min(6.17vw,5.75rem)]"
      >
        {(uneLigne ? [0] : [0, 1]).map((i) => (
          <div key={i} className="h-[1.1em]">
            <span />
            <span className="size-[0.6316em] rounded-full bg-bleu align-[0.039em]" />
          </div>
        ))}
      </div>
    </section>
  );
}
