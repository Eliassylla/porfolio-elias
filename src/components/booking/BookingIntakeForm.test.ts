import { describe, expect, it } from "vitest";

import { defaultAttribution } from "@/lib/attribution/capture";
import { bookingApiRequestSchema } from "../../../worker/contract";

import { bookingIntakeSchema, buildBookingRequest } from "./bookingIntake";

const intake = { problem: "Des tâches répétitives", name: "Ada Lovelace", email: "ada@example.com" };
const attribution = {
  ...defaultAttribution(),
  utm_source: "linkedin",
  utm_medium: "social",
  utm_campaign: "lancement",
};

describe("bookingIntakeSchema", () => {
  it("accepte chaque réponse de la section, telle quelle", () => {
    expect(bookingIntakeSchema.safeParse(intake).success).toBe(true);
  });

  it("demande un problème, un nom et un e-mail", () => {
    const { error } = bookingIntakeSchema.safeParse({ problem: " ", name: "", email: "ada" });
    expect(error?.issues.map(({ path }) => path[0])).toEqual(["problem", "name", "email"]);
  });
});

describe("buildBookingRequest", () => {
  it("met le problème dans les notes de Cal.com, avec l'attribution", () => {
    const request = buildBookingRequest({
      attribution,
      intake,
      start: "2026-08-12T09:30:00.000Z",
      timeZone: "Africa/Casablanca",
    });

    expect(request).toEqual({
      action: "book",
      start: "2026-08-12T09:30:00.000Z",
      timeZone: "Africa/Casablanca",
      attendee: { name: "Ada Lovelace", email: "ada@example.com" },
      bookingFieldsResponses: {
        utm_source: "linkedin",
        utm_medium: "social",
        utm_campaign: "lancement",
        utm_content: "none",
        landing_path: "/",
        referrer_host: "none",
        notes: "Des tâches répétitives",
      },
    });
    // Ce que le site envoie est bien ce que le serveur accepte.
    expect(bookingApiRequestSchema.safeParse(request).success).toBe(true);
  });

  it("refuse un créneau invalide", () => {
    expect(() =>
      buildBookingRequest({ attribution, intake, start: "date-invalide", timeZone: "UTC" }),
    ).toThrow("Créneau invalide");
  });
});
