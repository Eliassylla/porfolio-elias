import type { MouseEvent } from "react";

export const OPEN_BOOKING_DIALOG_EVENT = "portfolio:open-booking";

/** Ouvre la réservation. `probleme` remplit déjà le premier champ. */
export function openBookingDialog(probleme = "") {
  window.dispatchEvent(new CustomEvent<string>(OPEN_BOOKING_DIALOG_EVENT, { detail: probleme }));
}

export function useBookingDialog() {
  return {
    onClick: (event: MouseEvent<HTMLElement>) => {
      event.preventDefault();
      openBookingDialog();
    },
  } as const;
}
