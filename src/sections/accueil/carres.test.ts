import { describe, expect, it } from "vitest";
import { decouper, grille } from "./carres";

const nombre = (trace: string) => trace.split("M").length - 1;

describe("la transition en carrés", () => {
  const g = grille(390, 844, 6);

  it("couvre tout l'écran au départ, et plus rien à la fin", () => {
    expect(g.cote * 13).toBeGreaterThanOrEqual(844);
    expect(nombre(decouper(g, 0).reste)).toBe(6 * 13);
    expect(decouper(g, 0).eclats.join("")).toBe("");
    expect(decouper(g, 1)).toEqual({ reste: "", eclats: ["", "", ""] });
  });

  it("part du haut : au milieu, le premier rang est parti et le dernier est en place", () => {
    const { reste } = decouper(g, 0.45);
    expect(reste).not.toContain("M0.0 0.0h");
    expect(reste).toContain(`M0.0 ${(12 * 65).toFixed(1)}h`);
  });

  it("se joue toujours pareil", () => {
    expect(decouper(grille(390, 844, 6), 0.5)).toEqual(decouper(g, 0.5));
  });
});
