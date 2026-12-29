import { useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import portrait from '@/assets/accueil/portrait.webp';
import { CartePresentation } from './CartePresentation';
import { ICONES } from '@/sections/accueil/traces';
import { MOINS_D_ANIMATIONS } from '@/hooks/useMedia';
import { cn } from '@/lib/utils';

// « Projets » s'ajoute ici le jour où la page existe (specs/015-nouvel-accueil, décision 1).

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bleu focus-visible:ring-offset-2';

function Photo({ className }: { className: string }) {
  return (
    <img
      src={portrait}
      alt=""
      width={936}
      height={720}
      className={cn('rounded-full bg-gris-clair object-cover object-[50%_20%]', className)}
    />
  );
}

export function Header() {
  const { pathname } = useLocation();
  const [ouverte, setOuverte] = useState(false);
  // Le bouton qui a ouvert la carte reprend le focus à la fermeture.
  const origine = useRef<HTMLButtonElement | null>(null);
  const accueil = pathname === '/';

  const remonter = (event: MouseEvent) => {
    if (!accueil) return;
    event.preventDefault();
    const doux = ScrollSmoother.get();
    if (doux) doux.scrollTo(0, true);
    else window.scrollTo({ top: 0, behavior: window.matchMedia(MOINS_D_ANIMATIONS).matches ? 'auto' : 'smooth' });
  };

  const ouvrir = (event: MouseEvent<HTMLButtonElement>) => {
    origine.current = event.currentTarget;
    setOuverte(true);
  };

  const bouton = {
    type: 'button' as const,
    'aria-label': "Ouvrir la présentation d'Elias",
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': ouverte,
    onClick: ouvrir,
  };

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="fixed left-1/2 top-[1.125rem] z-40 hidden h-[3.375rem] w-[min(60rem,calc(100%-2.5rem))] -translate-x-1/2 items-center justify-between rounded-2xl bg-white pl-2.5 pr-[1.125rem] md:flex"
      >
        <Link
          to="/"
          onClick={remonter}
          aria-current={accueil ? 'page' : undefined}
          className={cn(
            'flex h-[2.375rem] items-center rounded-[0.6875rem] px-4 text-[0.96875rem] transition-colors',
            FOCUS,
            accueil ? 'bg-bleu-clair font-semibold text-bleu' : 'font-medium text-encre hover:bg-gris-clair',
          )}
        >
          Accueil
        </Link>
        <button {...bouton} className={cn('rounded-full transition-opacity hover:opacity-85', FOCUS)}>
          <Photo className="size-9" />
        </button>
      </nav>

      <nav
        aria-label="Navigation principale"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex h-[66px] -translate-x-1/2 rounded-full bg-white p-1.5 shadow-[0_12px_28px_-4px_rgb(11_31_85/0.24)] md:hidden"
      >
        <Link
          to="/"
          onClick={remonter}
          aria-current={accueil ? 'page' : undefined}
          className={cn(
            'flex w-[88px] flex-col items-center justify-center gap-[3px] rounded-full text-xs',
            FOCUS,
            accueil ? 'bg-bleu-clair font-semibold text-bleu' : 'font-medium text-encre/80',
          )}
        >
          <svg viewBox="0 0 256 256" className="size-6" fill="currentColor" aria-hidden="true">
            <path d={ICONES.accueil} />
          </svg>
          Accueil
        </Link>
        <button
          {...bouton}
          className={cn('flex w-[88px] flex-col items-center justify-center gap-[3px] rounded-full text-xs font-medium text-encre/80', FOCUS)}
        >
          <Photo className="size-6" />
          À propos
        </button>
      </nav>

      <CartePresentation ouverte={ouverte} onOuverte={setOuverte} origine={origine} />
    </>
  );
}
