import type { RefObject } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import portrait from '@/assets/accueil/portrait.webp';
import { businessInfo } from '@/data/business';
import { useBookingDialog } from '@/hooks/useBookingDialog';
import { ICONES } from '@/sections/accueil/traces';

interface Props {
  ouverte: boolean;
  onOuverte: (ouverte: boolean) => void;
  origine: RefObject<HTMLButtonElement | null>;
}

/** La carte flottante d'Elias : du bas sur téléphone, de la droite sur ordinateur. */
export function CartePresentation({ ouverte, onOuverte, origine }: Props) {
  const reservation = useBookingDialog();

  return (
    <Dialog.Root open={ouverte} onOpenChange={onOuverte}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0a0f1f]/30 duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-reduce:!animate-none" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            origine.current?.focus({ preventScroll: true });
          }}
          className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] top-3 z-50 mx-auto flex max-w-[30rem] flex-col overflow-hidden rounded-[30px] bg-white text-encre shadow-2xl outline-none duration-500 ease-[cubic-bezier(.23,1,.32,1)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-200 data-[state=open]:slide-in-from-bottom-full data-[state=closed]:slide-out-to-bottom-full motion-reduce:!animate-none md:bottom-auto md:left-auto md:right-4 md:top-4 md:h-[min(calc(100svh-2rem),44rem)] md:mx-0 md:w-[25rem] md:data-[state=open]:slide-in-from-bottom-0 md:data-[state=closed]:slide-out-to-bottom-0 md:data-[state=open]:slide-in-from-right-full md:data-[state=closed]:slide-out-to-right-full"
        >
          {/* Sur un écran très bas, la carte défile plutôt que de couper le bouton. */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
            <img
              src={portrait}
              alt=""
              width={920}
              height={960}
              className="min-h-32 w-full flex-[0_1_auto] object-cover object-[50%_14%]"
            />
            <div className="flex shrink-0 grow flex-col px-[18px] pb-[18px] pt-[22px] md:px-[26px] md:pb-[26px]">
              <Dialog.Title className="font-titre text-[2.375rem] font-semibold leading-none tracking-[-0.034em]">
                {businessInfo.name}
              </Dialog.Title>
              <dl className="mb-6 mt-5 grid grid-cols-[82px_1fr] gap-y-[18px] text-base leading-[22px]">
                {businessInfo.accueil.presentation.map(([nom, valeur]) => (
                  <div key={nom} className="contents">
                    <dt className="text-[15px] text-gris">{nom}</dt>
                    <dd className="text-balance font-semibold">{valeur}</dd>
                  </div>
                ))}
              </dl>
              <button
                type="button"
                onClick={(event) => {
                  onOuverte(false);
                  reservation.onClick(event);
                }}
                className="mt-auto h-[54px] shrink-0 rounded-full bg-bleu text-base font-semibold text-white transition-colors hover:bg-[#164be0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bleu focus-visible:ring-offset-2"
              >
                {businessInfo.accueil.cta}
              </button>
            </div>
          </div>
          <Dialog.Close
            aria-label="Fermer"
            className="absolute right-4 top-3.5 flex size-10 items-center justify-center rounded-full bg-white transition-colors hover:bg-gris-clair focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bleu"
          >
            <svg viewBox="0 0 256 256" className="size-[17px]" fill="currentColor" aria-hidden="true">
              <path d={ICONES.fermer} />
            </svg>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
