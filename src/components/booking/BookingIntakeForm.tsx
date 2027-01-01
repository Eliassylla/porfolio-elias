import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Globe2, Video } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useForm } from "react-hook-form";

import portrait from "@/assets/accueil/portrait.webp";
import {
  type AvailableDay,
  type AvailableSlot,
  bookingIntakeSchema,
  type BookingConfirmation,
  type BookingIntake,
} from "@/components/booking/bookingIntake";
import { cn } from "@/lib/utils";

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-bleu focus-visible:ring-offset-2";

/** « 2027-01-05 » à midi : le jour ne change pas, quel que soit le fuseau du visiteur. */
const jour = (date: string) => new Date(`${date}T12:00:00`);
const ecrire = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", options).format(date);
const majuscule = (texte: string) => texte.charAt(0).toUpperCase() + texte.slice(1);
/** « 09:00 » se lit « 9:00 ». */
const heure = (label: string) => label.replace(/^0/, "");

function BoutonPrincipal({ className, ...props }: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      className={cn(
        "h-[3.25rem] w-full shrink-0 rounded-full bg-bleu text-[1.03rem] font-semibold text-white transition-colors hover:bg-[#164be0] disabled:pointer-events-none disabled:opacity-35",
        FOCUS,
        className,
      )}
      {...props}
    />
  );
}

/** Le titre d'une étape reçoit le focus quand elle s'affiche : un lecteur d'écran l'annonce. */
function Titre({ focus, className, children }: { focus: boolean; className?: string; children: string }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (focus) titre.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    <h2 ref={titre} tabIndex={-1} className={cn("font-titre text-2xl font-semibold tracking-[-0.026em] text-encre outline-none md:text-[1.75rem]", className)}>
      {children}
    </h2>
  );
}

function Entete({ etape, titre, focus, retour }: { etape: number; titre: string; focus: boolean; retour?: () => void }) {
  return (
    <header className="pr-10">
      <p className="flex h-6 items-center gap-1 text-[0.90625rem] font-medium text-gris">
        {retour && (
          <button
            type="button"
            aria-label="Revenir à votre besoin"
            onClick={retour}
            className={cn("-ml-2.5 flex size-10 items-center justify-center rounded-full text-encre transition-colors hover:bg-gris-clair", FOCUS)}
          >
            <ArrowLeft aria-hidden="true" className="size-[1.125rem]" />
          </button>
        )}
        Étape {etape} sur 2
      </p>
      <Titre focus={focus} className="mt-1 leading-tight">{titre}</Titre>
    </header>
  );
}

/** À gauche sur ordinateur : avec qui, combien de temps, et le créneau choisi. */
export function BookingEventSummary({ start }: { start?: string | null }) {
  const lignes: [typeof Clock3, string][] = [
    [Clock3, "30 minutes"],
    [Video, "Google Meet"],
    [Globe2, "Votre fuseau horaire"],
  ];
  if (start) {
    const date = new Date(start);
    lignes.push([CalendarDays, majuscule(`${ecrire(date, { weekday: "long", day: "numeric", month: "long" })} à ${heure(ecrire(date, { hour: "2-digit", minute: "2-digit" }))}`)]);
  }

  return (
    <aside className="hidden bg-papier p-8 text-encre lg:block">
      <span className="block size-12 overflow-hidden rounded-full bg-gris-clair">
        <img src={portrait} alt="" width={920} height={960} className="size-full origin-[52%_18%] scale-[1.12] object-cover object-top" />
      </span>
      <h3 className="mt-4 font-titre text-xl font-semibold tracking-[-0.026em]">Appel avec Elias</h3>
      <ul className="mt-6 flex flex-col gap-3.5 text-[0.9375rem] leading-snug text-gris">
        {lignes.map(([Icone, texte], i) => (
          <li key={i} className={cn("flex gap-3", i === 3 && "font-medium text-encre")}>
            <Icone aria-hidden="true" className="mt-px size-[1.125rem] shrink-0" />
            {texte}
          </li>
        ))}
      </ul>
    </aside>
  );
}

const CHAMP =
  "mt-2 block w-full rounded-[10px] bg-white px-3.5 text-base text-encre shadow-[inset_0_0_0_1px_#cfcfd8] outline-none transition-shadow placeholder:text-gris focus:shadow-[inset_0_0_0_2px_var(--color-bleu)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#d92d20]";

function Champ({ id, nom, erreur, children }: { id: string; nom: string; erreur?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-[0.9375rem] font-semibold text-encre">{nom}</label>
      {children}
      {erreur && <p id={`${id}-erreur`} role="alert" className="mt-1.5 text-sm text-[#b42318]">{erreur}</p>}
    </div>
  );
}

interface BookingIntakeFormProps {
  initialValues: BookingIntake;
  onContinue: (intake: BookingIntake) => void;
}

export function BookingIntakeForm({ initialValues, onContinue }: BookingIntakeFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<BookingIntake>({
    resolver: zodResolver(bookingIntakeSchema),
    defaultValues: initialValues,
  });
  const champ = (nom: keyof BookingIntake) => ({
    id: `reservation-${nom}`,
    "aria-invalid": Boolean(errors[nom]),
    "aria-describedby": errors[nom] ? `reservation-${nom}-erreur` : undefined,
    ...register(nom),
  });

  return (
    <div className="p-6 md:p-8">
      {/* À l'ouverture, c'est la fenêtre qui place le focus ; ici, seulement au retour de l'étape 2. */}
      <Entete etape={1} titre="Parlez-moi de votre besoin" focus={initialValues.name !== ""} />
      <form noValidate className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit(onContinue)}>
        <Champ id="reservation-problem" nom="Votre problème" erreur={errors.problem?.message}>
          <textarea rows={3} placeholder="Ex. je relance mes devis à la main" className={cn(CHAMP, "h-[6.5rem] resize-none py-3 leading-6")} {...champ("problem")} />
        </Champ>
        <Champ id="reservation-name" nom="Votre nom" erreur={errors.name?.message}>
          <input type="text" autoComplete="name" placeholder="Claire Martin" className={cn(CHAMP, "h-12")} {...champ("name")} />
        </Champ>
        <Champ id="reservation-email" nom="Votre e-mail" erreur={errors.email?.message}>
          <input type="email" autoComplete="email" placeholder="claire@exemple.fr" className={cn(CHAMP, "h-12")} {...champ("email")} />
        </Champ>
        <BoutonPrincipal type="submit" className="mt-2">Choisir un créneau</BoutonPrincipal>
      </form>
    </div>
  );
}

/** Le nombre de jours montrés à la fois. */
const PAR_PAGE = 5;

interface BookingSlotPickerProps {
  availability: AvailableDay[];
  status: "loading" | "ready" | "error";
  error: string | null;
  selectedDate: string;
  selectedStart: string | null;
  isSubmitting: boolean;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: AvailableSlot) => void;
  onBack: () => void;
  onConfirm: () => void;
  onRetry: () => void;
}

export function BookingSlotPicker({
  availability,
  status,
  error,
  selectedDate,
  selectedStart,
  isSubmitting,
  onSelectDate,
  onSelectSlot,
  onBack,
  onConfirm,
  onRetry,
}: BookingSlotPickerProps) {
  const [page, setPage] = useState(() => Math.max(0, Math.floor(availability.findIndex(({ date }) => date === selectedDate) / PAR_PAGE)));
  const jours = availability.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE);
  const creneaux = availability.find(({ date }) => date === selectedDate)?.slots ?? [];
  const mois = [...new Set(jours.map(({ date }) => ecrire(jour(date), { month: "long" })))].join(" et ");

  const tourner = (vers: number) => {
    setPage(vers);
    onSelectDate(availability[vers * PAR_PAGE].date);
  };
  const fleche = (nom: string, vers: number, Icone: typeof ChevronLeft) => (
    <button
      type="button"
      aria-label={nom}
      disabled={isSubmitting || vers < 0 || vers * PAR_PAGE >= availability.length}
      onClick={() => tourner(vers)}
      className={cn("flex size-10 items-center justify-center rounded-full transition-colors hover:bg-gris-clair disabled:pointer-events-none disabled:opacity-25", FOCUS)}
    >
      <Icone aria-hidden="true" className="size-5" />
    </button>
  );
  const case_ = (choisi: boolean) =>
    cn("transition-colors disabled:pointer-events-none", FOCUS, choisi ? "bg-encre text-white" : "bg-gris-clair text-encre hover:bg-[#e2e2ea]");

  return (
    <div className="flex min-h-full flex-col px-6 pt-6 text-encre md:px-8 md:pt-8">
      <Entete etape={2} titre="Choisissez un créneau" focus retour={isSubmitting ? undefined : onBack} />

      {status === "loading" && <p role="status" className="mt-8 text-gris">Chargement des créneaux…</p>}

      {status === "error" && (
        <div className="mt-8">
          <p role="alert">{error ?? "Les créneaux ne s'affichent pas."}</p>
          <BoutonPrincipal type="button" className="mt-5" onClick={onRetry}>Réessayer</BoutonPrincipal>
        </div>
      )}

      {status === "ready" && availability.length === 0 && <p className="mt-8 text-gris">Aucun créneau libre dans les trente prochains jours.</p>}

      {status === "ready" && availability.length > 0 && (
        <>
          <div className="-mr-2.5 mt-3 flex items-center justify-between">
            <p aria-live="polite" className="font-semibold">{majuscule(mois)}</p>
            <div className="flex">
              {fleche("Jours précédents", page - 1, ChevronLeft)}
              {fleche("Jours suivants", page + 1, ChevronRight)}
            </div>
          </div>
          <div role="group" aria-label="Choisir un jour" className="mt-1.5 grid grid-cols-5 gap-2">
            {jours.map(({ date }) => {
              const choisi = date === selectedDate;
              return (
                <button
                  key={date}
                  type="button"
                  disabled={isSubmitting}
                  aria-pressed={choisi}
                  aria-label={majuscule(ecrire(jour(date), { weekday: "long", day: "numeric", month: "long" }))}
                  onClick={() => onSelectDate(date)}
                  className={cn("flex h-[4.5rem] flex-col items-center justify-center gap-1 rounded-2xl", case_(choisi))}
                >
                  <span className={cn("text-[0.8125rem] font-medium leading-none", choisi ? "text-gris-nuit" : "text-gris")}>{majuscule(ecrire(jour(date), { weekday: "short" }))}</span>
                  <span className="text-[1.1875rem] font-semibold leading-tight">{jour(date).getDate()}</span>
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="Choisir une heure" className="mt-6 grid grid-cols-3 gap-2.5 pb-4 md:grid-cols-4">
            {creneaux.map((slot) => (
              <button
                key={slot.start}
                type="button"
                disabled={isSubmitting}
                aria-pressed={slot.start === selectedStart}
                onClick={() => onSelectSlot(slot)}
                className={cn("min-h-11 rounded-[14px] px-1 text-[0.96875rem] font-medium", case_(slot.start === selectedStart))}
              >
                {heure(slot.label)}
              </button>
            ))}
          </div>
          {/* Sous les heures, ou collé en bas quand il y en a trop pour l'écran. */}
          <div className="sticky bottom-0 -mx-1 bg-white px-1 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 md:pb-8">
            {error && <p role="alert" className="mb-3 text-sm text-[#b42318]">{error}</p>}
            <BoutonPrincipal type="button" disabled={!selectedStart || isSubmitting} onClick={onConfirm}>
              {isSubmitting ? "Confirmation…" : "Confirmer l'appel"}
            </BoutonPrincipal>
          </div>
        </>
      )}
    </div>
  );
}

interface BookingSuccessProps {
  email: string;
  confirmation: BookingConfirmation;
  onClose: () => void;
}

export function BookingSuccess({ email, confirmation, onClose }: BookingSuccessProps) {
  const quand = ecrire(new Date(confirmation.start), { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="flex min-h-full flex-col items-center justify-center p-8 text-center text-encre">
      <CheckCircle2 aria-hidden="true" className="size-14 text-[#12a150]" />
      <Titre focus className="mt-5">Votre appel est confirmé</Titre>
      <p className="mt-3 text-balance font-semibold">{majuscule(quand)}</p>
      <p className="mt-2 max-w-sm text-balance break-words text-gris">30 minutes sur Google Meet. L'invitation arrive à {email}.</p>
      <BoutonPrincipal type="button" className="mt-8 max-w-60" onClick={onClose}>Fermer</BoutonPrincipal>
    </div>
  );
}
