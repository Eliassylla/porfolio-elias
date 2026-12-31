import { z } from "zod";

import {
  type Attribution,
  toCalBookingFields,
} from "@/lib/attribution/capture";

/** Les trois champs du formulaire : le problème, puis de quoi confirmer l'appel. */
export const bookingIntakeSchema = z.object({
  problem: z
    .string()
    .trim()
    .min(3, "Dites en quelques mots ce qui vous ralentit.")
    .max(800, "Restez sous 800 caractères."),
  name: z
    .string()
    .trim()
    .min(2, "Indiquez votre nom.")
    .max(120, "Restez sous 120 caractères."),
  email: z.string().trim().email("Indiquez une adresse e-mail valide."),
});

export type BookingIntake = z.infer<typeof bookingIntakeSchema>;

export const EMPTY_INTAKE: BookingIntake = { problem: "", name: "", email: "" };

export interface AvailableDay {
  date: string;
  slots: AvailableSlot[];
}

export interface AvailableSlot {
  start: string;
  time: string;
  label: string;
}

export interface CustomBookingRequest {
  action: "book";
  start: string;
  timeZone: string;
  attendee: { name: string; email: string };
  bookingFieldsResponses: Record<string, string>;
}

export interface BookingConfirmation {
  uid: string | null;
  start: string;
  status: string;
}

interface BuildBookingRequestInput {
  attribution: Attribution;
  intake: BookingIntake;
  start: string;
  timeZone: string;
}

export function buildBookingRequest({
  attribution,
  intake,
  start,
  timeZone,
}: BuildBookingRequestInput): CustomBookingRequest {
  const selectedStart = new Date(start);

  if (Number.isNaN(selectedStart.getTime())) {
    throw new Error("Créneau invalide");
  }

  return {
    action: "book",
    start: selectedStart.toISOString(),
    timeZone,
    attendee: { name: intake.name, email: intake.email },
    // `notes` est le champ de base de Cal.com : il s'affiche dans la réservation et dans ses e-mails.
    bookingFieldsResponses: {
      ...toCalBookingFields(attribution),
      notes: intake.problem,
    },
  };
}
