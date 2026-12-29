import { describe, expect, it } from "vitest";
import { FIN, PHRASE_1, PHRASE_2, etatPhrases } from "./ecriture";

const toutes = (uneLigne: boolean) => Array.from({ length: 200 }, (_, i) => etatPhrases((i / 199) * (FIN + 1), uneLigne));

describe("les deux phrases", () => {
  it("montre la première phrase entière avec le rond, puis la seconde entière sans lui", () => {
    expect(etatPhrases(2, true)).toMatchObject({ lignes: [PHRASE_1], rond: 0, taille: 1 });
    expect(etatPhrases(FIN + 0.5, true)).toMatchObject({ lignes: [PHRASE_2], rond: -1 });
  });

  it("coupe aux mêmes endroits que le dessin sur téléphone", () => {
    expect(etatPhrases(2, false)).toMatchObject({ lignes: ["Moins de tâches", "répétitives."], rond: 1 });
    expect(etatPhrases(FIN, false).lignes).toEqual(["Plus de temps", "pour vos clients."]);
  });

  it("n'affiche jamais autre chose que le début d'une des deux phrases", () => {
    for (const { lignes } of toutes(true)) expect([PHRASE_1, PHRASE_2].some((p) => p.startsWith(lignes[0]))).toBe(true);
  });

  it("ne rétrécit jamais la seconde phrase pendant qu'elle s'écrit", () => {
    const tailles = toutes(true).filter((e) => e.rond === -1).map((e) => e.taille);
    expect(tailles).toEqual([...tailles].sort((a, b) => a - b));
  });
});
