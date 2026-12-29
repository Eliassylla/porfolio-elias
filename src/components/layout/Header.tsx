import { useRef, useState, type MouseEvent } from 'react';
import { useLocation } from 'react-router-dom';
import portrait from '@/assets/accueil/portrait.webp';
import { businessInfo } from '@/data/business';
import { useBookingDialog } from '@/hooks/useBookingDialog';
import { cn } from '@/lib/utils';
import { CartePresentation } from './CartePresentation';

// « Projets » s'ajoute ici le jour où la page existe (specs/015-nouvel-accueil, décision 1).

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bleu focus-visible:ring-offset-2';

export function Header() {
  const { pathname } = useLocation();
  const [ouverte, setOuverte] = useState(false);
  // Le bouton qui a ouvert la carte reprend le focus à la fermeture.
  const origine = useRef<HTMLButtonElement | null>(null);
  const reservation = useBookingDialog();

  const ouvrir = (event: MouseEvent<HTMLButtonElement>) => {
    origine.current = event.currentTarget;
    setOuverte(true);
  };

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="fixed left-1/2 top-2.5 z-40 flex h-[3.375rem] w-[min(60rem,calc(100%-2rem))] -translate-x-1/2 items-center justify-between rounded-2xl bg-white pl-1.5 pr-2 shadow-[0_12px_28px_-8px_rgb(11_31_85/0.2)] md:top-[1.125rem] md:w-[min(60rem,calc(100%-2.5rem))] md:shadow-[0_10px_16px_rgb(17_17_20/0.18),0_2px_4px_rgb(17_17_20/0.12)]"
      >
        <button
          type="button"
          aria-label={`Ouvrir la présentation d'${businessInfo.name}`}
          aria-haspopup="dialog"
          aria-expanded={ouverte}
          onClick={ouvrir}
          className={cn('flex h-11 items-center gap-2.5 rounded-xl pl-1 pr-2.5 text-base font-semibold text-encre transition-colors hover:bg-gris-clair', FOCUS)}
        >
          <span className="size-9 shrink-0 overflow-hidden rounded-full bg-gris-clair">
            <img src={portrait} alt="" width={920} height={960} className="size-full origin-[52%_18%] scale-[1.12] object-cover object-top" />
          </span>
          {businessInfo.name}
        </button>
        {/* Sur l'accueil, il attend que le bouton de l'intro soit sorti de l'écran : jamais deux fois le même. */}
        <button
          type="button"
          {...reservation}
          className={cn(
            'h-10 rounded-full bg-bleu px-4 text-[0.90625rem] font-semibold text-white transition-[background-color,opacity,visibility] duration-200 hover:bg-[#164be0] max-[359px]:px-3 max-[359px]:text-[0.8125rem]',
            FOCUS,
            pathname === '/' && 'invisible opacity-0 [[data-intro-passee]_&]:visible [[data-intro-passee]_&]:opacity-100',
          )}
        >
          {businessInfo.accueil.cta}
        </button>
      </nav>

      <CartePresentation ouverte={ouverte} onOuverte={setOuverte} origine={origine} />
    </>
  );
}
