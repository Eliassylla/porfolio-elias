import { useCallback, useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";

import {
  BookingEventSummary,
  BookingIntakeForm,
  BookingSlotPicker,
  BookingSuccess,
} from "@/components/booking/BookingIntakeForm";
import { BookingError, fetchAvailability, submitBooking } from "@/components/booking/bookingApi";
import {
  type AvailableDay,
  type BookingConfirmation,
  type BookingIntake,
  buildBookingRequest,
  EMPTY_INTAKE,
} from "@/components/booking/bookingIntake";
import { OPEN_BOOKING_DIALOG_EVENT } from "@/hooks/useBookingDialog";
import { ORDINATEUR } from "@/hooks/useMedia";
import { type Attribution } from "@/lib/attribution/capture";
import { ICONES } from "@/sections/accueil/traces";

const fuseau = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const dire = (erreur: unknown, sinon: string) => (erreur instanceof BookingError ? erreur.message : sinon);
const SANS_REPONSE = "La confirmation n'est pas arrivée. Regardez vos e-mails avant de réessayer.";

/**
 * La réservation : trois champs, puis un créneau. Elle monte du bas sur téléphone et s'ouvre
 * au milieu sur ordinateur. Une réponse de la section « Quel problème… » remplit déjà le premier champ.
 */
export function CalBookingDialog({ attribution }: { attribution: Attribution }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"intake" | "slot" | "success">("intake");
  const [intake, setIntake] = useState<BookingIntake>(EMPTY_INTAKE);
  const [availability, setAvailability] = useState<AvailableDay[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStart, setSelectedStart] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Le bouton touché reprend le focus à la fermeture.
  const origine = useRef<HTMLElement | null>(null);
  // Un envoi resté sans réponse : ce créneau est peut-être déjà réservé par ce visiteur.
  const incertain = useRef<string | null>(null);

  useEffect(() => {
    const ouvrir = (event: Event) => {
      setStep("intake");
      setIntake({ ...EMPTY_INTAKE, problem: (event as CustomEvent<string>).detail ?? "" });
      setSelectedDate("");
      setSelectedStart(null);
      setConfirmation(null);
      setError(null);
      incertain.current = null;
      origine.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener(OPEN_BOOKING_DIALOG_EVENT, ouvrir);
    return () => window.removeEventListener(OPEN_BOOKING_DIALOG_EVENT, ouvrir);
  }, []);

  // Les créneaux se chargent dès l'ouverture, pendant que le visiteur écrit.
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setStatus("loading");
    fetchAvailability(fuseau(), controller.signal)
      .then((days) => {
        setAvailability(days);
        setSelectedDate((date) => (days.some((day) => day.date === date) ? date : (days[0]?.date ?? "")));
        setStatus("ready");
      })
      .catch((erreur) => {
        if (controller.signal.aborted) return;
        setError(dire(erreur, "Les créneaux ne s'affichent pas."));
        setStatus("error");
      });
    return () => controller.abort();
  }, [open, attempt]);

  const reessayer = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  const confirmer = async () => {
    if (!selectedStart) return;
    setError(null);
    setIsSubmitting(true);
    try {
      setConfirmation(await submitBooking(buildBookingRequest({ attribution, intake, start: selectedStart, timeZone: fuseau() })));
      setStep("success");
    } catch (erreur) {
      const pris = erreur instanceof BookingError && erreur.status === 409;
      setError(
        pris && incertain.current === selectedStart
          ? "Ce créneau est peut-être déjà réservé à votre nom. Regardez vos e-mails avant d'en choisir un autre."
          : dire(erreur, SANS_REPONSE),
      );
      if (!(erreur instanceof BookingError) || erreur.status >= 500) incertain.current = selectedStart;
      // Ce créneau vient d'être pris : on recharge la liste, le message reste affiché.
      if (pris) {
        setSelectedStart(null);
        setAttempt((n) => n + 1);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  let etape;
  if (step === "success" && confirmation) {
    etape = <BookingSuccess email={intake.email} confirmation={confirmation} onClose={() => setOpen(false)} />;
  } else if (step === "slot") {
    etape = (
      <BookingSlotPicker
        // Montée de nouveau quand la liste change : la page de jours suit le jour choisi.
        key={status}
        availability={availability}
        status={status}
        error={error}
        selectedDate={selectedDate}
        selectedStart={selectedStart}
        isSubmitting={isSubmitting}
        onSelectDate={(date) => {
          setSelectedDate(date);
          setSelectedStart(null);
        }}
        onSelectSlot={({ start }) => {
          setSelectedStart(start);
          setError(null);
        }}
        onBack={() => setStep("intake")}
        onConfirm={confirmer}
        onRetry={reessayer}
      />
    );
  } else {
    etape = (
      <BookingIntakeForm
        initialValues={intake}
        onContinue={(valeurs) => {
          setIntake(valeurs);
          setError(null);
          setStep("slot");
        }}
      />
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={(oui) => !isSubmitting && setOpen(oui)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-reduce:!animate-none" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            // Sur téléphone, le clavier cacherait le formulaire : on laisse le visiteur toucher un champ.
            event.preventDefault();
            const contenu = event.currentTarget as HTMLElement;
            const vide = [...contenu.querySelectorAll<HTMLInputElement>("textarea, input")].find((champ) => !champ.value);
            (window.matchMedia(ORDINATEUR).matches && vide ? vide : contenu).focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            // Parti de la carte de présentation, ou de Safari qui ne le donne pas : le bouton du menu.
            const bouton = origine.current;
            const menu = document.querySelector<HTMLElement>("[data-reserver]");
            (bouton?.isConnected && bouton !== document.body ? bouton : menu)?.focus({ preventScroll: true });
          }}
          className="fixed inset-x-0 bottom-0 top-[min(5.25rem,12svh)] z-50 overflow-hidden rounded-t-[20px] bg-white shadow-2xl outline-none duration-500 ease-[cubic-bezier(.23,1,.32,1)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-200 data-[state=open]:slide-in-from-bottom-full data-[state=closed]:slide-out-to-bottom-full motion-reduce:!animate-none md:inset-0 md:m-auto md:h-[min(39rem,calc(100svh-3rem))] md:w-[min(34rem,calc(100%-3rem))] md:rounded-[28px] md:duration-300 md:data-[state=closed]:fade-out-0 md:data-[state=open]:fade-in-0 md:data-[state=closed]:slide-out-to-bottom-4 md:data-[state=open]:slide-in-from-bottom-4 lg:grid lg:w-[54rem] lg:grid-cols-[17rem_minmax(0,1fr)]"
        >
          <Dialog.Title className="sr-only">Réserver un appel</Dialog.Title>
          <BookingEventSummary start={step === "slot" ? selectedStart : null} />
          <div key={step} className="h-full overflow-y-auto overscroll-contain">{etape}</div>
          <Dialog.Close
            aria-label="Fermer"
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white text-encre transition-colors hover:bg-gris-clair focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bleu"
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
