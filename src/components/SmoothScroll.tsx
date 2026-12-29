import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { MOINS_D_ANIMATIONS, ORDINATEUR, useMedia } from "@/hooks/useMedia";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

interface SmoothScrollProps {
  children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // ScrollSmoother dégrade le scroll tactile (normalizeScroll = bug iOS connu) :
  // on l'active uniquement sur desktop, et il s'arrête si la fenêtre devient étroite.
  // Les deux blocs restent dans la page pour ne pas la remonter ; c'est GSAP qui pose
  // et retire leur style (wrapper fixe).
  const ordinateur = useMedia(ORDINATEUR);
  const immobile = useMedia(MOINS_D_ANIMATIONS);
  const enableSmooth = ordinateur && !immobile;

  useGSAP(() => {
    if (!enableSmooth) return;
    const smoother = ScrollSmoother.create({
      wrapper: wrapperRef.current!,
      content: contentRef.current!,
      smooth: 1.4,
      effects: true,
      normalizeScroll: false,
    });

    const refreshFrame = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh(true);
    });

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      smoother.kill();
    };
  }, { scope: wrapperRef, dependencies: [enableSmooth], revertOnUpdate: true });

  return (
    <div ref={wrapperRef} id="smooth-wrapper">
      <div ref={contentRef} id="smooth-content">
        {children}
      </div>
    </div>
  );
}
