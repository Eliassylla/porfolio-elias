import { useEffect, useRef, useState, type ReactNode } from "react";
import film from "@/assets/accueil/video-chatgpt.mp4";
import debut from "@/assets/accueil/video-debut.webp";
import image from "@/assets/accueil/video-image.webp";

/**
 * La vidéo ChatGPT d'Elias en entier (42 s), en boucle et sans son. Elle ne se charge qu'à
 * l'approche, tourne quand elle est à l'écran et respecte la pause du visiteur.
 * `suite` se dessine par-dessus : c'est la transition vers Méthode, qui agrandit `data-film` (Passage.tsx).
 */
export function Video({ immobile, suite }: { immobile: boolean; suite?: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const voulue = useRef(!immobile);
  const [enLecture, setEnLecture] = useState(false);

  useEffect(() => {
    const element = video.current!;
    voulue.current = !immobile;
    if (immobile) element.pause();
    const lire = () => element.play().catch(() => undefined); // refusée par l'appareil : le bouton reste
    const approche = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !immobile) element.preload = "auto";
    }, { rootMargin: "600px" });
    const ecran = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && voulue.current) lire();
      else if (!e.isIntersecting) element.pause();
    }, { threshold: 0.35 });
    // La carte, pas la vidéo : pendant la transition, la vidéo dépasse largement de l'écran.
    const carte = element.closest("[data-film]")!.parentElement!;
    approche.observe(carte);
    ecran.observe(carte);
    return () => { approche.disconnect(); ecran.disconnect(); };
  }, [immobile]);

  const basculer = () => {
    // Le bouton fait ce que son étiquette annonce, même si la vidéo vient de s'arrêter hors écran.
    const element = video.current!;
    voulue.current = !enLecture;
    if (enLecture) element.pause();
    else element.play().catch(() => undefined);
  };

  return (
    <div className="relative aspect-[350/362] md:aspect-[760/336]">
     <div data-film className="absolute inset-0 z-20 overflow-hidden rounded-[28px] bg-gris-clair md:rounded-[35px]">
      <video
        ref={video}
        src={film}
        poster={immobile ? image : debut}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlay={() => setEnLecture(true)}
        onPause={() => setEnLecture(false)}
        className="size-full object-cover"
      />
      <button
        type="button"
        onClick={basculer}
        aria-label={enLecture ? "Mettre la vidéo en pause" : "Lire la vidéo"}
        className="absolute bottom-[14px] right-[14px] flex size-12 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <svg viewBox="0 0 36 36" className="size-9 md:size-11" aria-hidden="true">
          <circle cx="18" cy="18" r="18" fill="#fff" fillOpacity=".92" />
          {enLecture ? (
            <path d="M14 13v10M22 13v10" stroke="#111114" strokeWidth="4" strokeLinecap="round" />
          ) : (
            <path d="M15 12.2v11.6L24.4 18z" fill="#111114" stroke="#111114" strokeWidth="1.6" strokeLinejoin="round" />
          )}
        </svg>
      </button>
      {suite}
     </div>
    </div>
  );
}
