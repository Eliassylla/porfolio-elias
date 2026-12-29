import { describe, expect, it } from "vitest";
import { DEBUT, FIN, PHRASE_1, PHRASE_2, RETOUR, etatPhrases } from "./ecriture";

const sansPoint = (p: string) => p.slice(0, -1);
const toutes = (uneLigne: boolean) => Array.from({ length: 400 }, (_, i) => etatPhrases((i / 399) * RETOUR, uneLigne));

describe("les deux phrases", () => {
  it("écrit chaque phrase entière, avec le rond posé en point final", () => {
    expect(etatPhrases(2.2, true)).toEqual({ lignes: [sansPoint(PHRASE_1)], rond: 0, point: 1, taille: 1 });
    expect(etatPhrases(FIN + 0.5, true)).toMatchObject({ lignes: [sansPoint(PHRASE_2)], rond: 0, point: 1 });
  });

  it("coupe aux mêmes endroits que le dessin sur téléphone", () => {
    expect(etatPhrases(2.2, false)).toMatchObject({ lignes: ["Moins de tâches", "répétitives"], rond: 1 });
    expect(etatPhrases(FIN, false)).toMatchObject({ lignes: ["Plus de temps", "pour vos clients"], rond: 1 });
  });

  it("n'affiche jamais autre chose que le début d'une des deux phrases", () => {
    for (const { lignes } of toutes(true)) expect([PHRASE_1, PHRASE_2].some((p) => p.startsWith(lignes[0]))).toBe(true);
  });

  it("boucle sans saut : la fin est la même image que le début", () => {
    const [a, b] = [etatPhrases(DEBUT, false), etatPhrases(RETOUR, false)];
    expect(b.lignes).toEqual(a.lignes);
    expect(b.taille).toBeCloseTo(a.taille);
    expect(b.point).toBeCloseTo(a.point);
  });

  it("ne change jamais de taille d'un coup", () => {
    const tailles = Array.from({ length: Math.ceil(RETOUR * 120) }, (_, i) => etatPhrases(i / 120, true).taille);
    tailles.slice(1).forEach((t, i) => expect(Math.abs(t - tailles[i])).toBeLessThan(0.03));
  });
});
