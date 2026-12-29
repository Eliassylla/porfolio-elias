import type { ReactNode } from "react";
import { businessInfo } from "@/data/business";
import { MOINS_D_ANIMATIONS, ORDINATEUR, useMedia } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";
import { Application } from "./Application";
import { Automatisation } from "./Automatisation";
import { Video } from "./Video";

const { automatisation, application, video } = businessInfo.accueil.services;

function Service({ id, nom, phrase, scene = true, children }: { id: string; nom: string; phrase: string; scene?: boolean; children: ReactNode }) {
  return (
    <section aria-labelledby={id} data-etat={scene ? "attente" : undefined} className="scroll-mt-28">
      <h3 id={id} className="font-titre text-[27px] font-semibold leading-[1.1] tracking-[-0.026em] md:text-[2.5rem] md:tracking-[-0.0325em]">
        {nom}
      </h3>
      <p className="mb-5 mt-1.5 text-base leading-6 text-gris-nuit md:mb-6 md:mt-2.5 md:text-[1.1875rem]">{phrase}</p>
      {children}
    </section>
  );
}

/**
 * `retenue` : les cartes attendent aussi la fin de la transition pour se jouer.
 * `suite` : ce qui se dessine sur la vidéo quand elle s'agrandit vers Méthode. La section finit alors
 * de façon à laisser la carte vidéo au milieu de l'écran.
 */
export function Services({ retenue = false, suite }: { retenue?: boolean; suite?: ReactNode }) {
  const tel = !useMedia(ORDINATEUR);
  const immobile = useMedia(MOINS_D_ANIMATIONS);

  return (
    <div
      className={cn(
        "bg-nuit pt-25 text-white md:pt-28",
        suite
          ? "pb-[max(4rem,calc((100svh-min(30rem,100vw-2.5rem)*1.0343)/2-1.5rem))] md:pb-[max(4rem,calc((100svh-min(60rem,100vw-2.5rem)*0.4421)/2-1rem))]"
          : "pb-16 md:pb-24",
      )}
    >
      <div className="mx-auto w-[min(30rem,calc(100%-2.5rem))] md:w-[min(60rem,calc(100%-2.5rem))]">
        <h2 className="w-fit font-titre text-4xl font-semibold leading-none tracking-[-0.033em] md:text-[3.5rem]">Services</h2>
        <div className="mt-12 flex flex-col gap-[132px] md:mt-[3.75rem] md:gap-[7.5rem]">
          <Service id="service-automatisation" {...automatisation}>
            <Automatisation key={tel ? "t" : "o"} tel={tel} immobile={immobile} retenue={retenue} />
          </Service>
          <Service id="service-application" {...application}>
            <Application key={tel ? "t" : "o"} tel={tel} immobile={immobile} retenue={retenue} />
          </Service>
          <Service id="service-video" {...video} scene={false}>
            <Video immobile={immobile} suite={suite} />
          </Service>
        </div>
      </div>
    </div>
  );
}
