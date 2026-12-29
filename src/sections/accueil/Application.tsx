import { useId } from "react";
import gsap from "gsap";
import { BLEU, Carte, Curseur, GRIS, Icone, Logo, Lueur, Squelette, Texte, type Bloc } from "./dessin";
import { useScene } from "./useScene";

const FEUILLE = [
  ["Client", "Statut", "Montant"],
  ["Dupont", "devis envoyé ?", "1200"],
  ["MARTIN", "en cours", "850 €"],
  ["Leroy", "voir avec Paul", "640"],
  ["", "", ""],
  ["Bernard", "ok", "2 400,00"],
  ["Petit", "à relancer !!", "300 ?"],
];
const SURLIGNES: Record<string, string> = { "2-1": "#FFF3B0", "3-1": "#FFD9D6", "3-2": "#FFD9D6", "5-0": "#DDF3E1", "6-1": "#FFF3B0" };

const VERT = { encre: "#0B7A3B", fond: "#E3F6EA" };
const CLIENTS = [
  { nom: "Dupont", montant: "1 200 €", statut: "Devis envoyé", encre: "#1D4FD7", fond: "#E4ECFF", rond: "#E4ECFF" },
  { nom: "Martin", montant: "850 €", statut: "En cours", encre: "#9A5200", fond: "#FFEFD6", rond: "#FFEFD6" },
  { nom: "Leroy", montant: "640 €", statut: "En attente", encre: "#55555F", fond: "#EFEFF3", rond: "#FDE7F8" },
  { nom: "Bernard", montant: "2 400 €", statut: "Payé", ...VERT, rond: "#E3F6EA" },
  { nom: "Petit", montant: "300 €", statut: "À relancer", encre: "#B42318", fond: "#FFE4E1", rond: "#EFEFF3" },
];

const TEL = {
  L: 350, H: 362, logo: [37, 38, 21], fichier: [58, 43.5, 16], y0: 66, h: 42, cols: [34, 146, 262, 349], retrait: 9, texteY: 26.5, corps: 14.5, num: 17.5,
  titre: [22, 53, 21], plus: [310, 46, 19], c0: 106, pas: 54, curseurFeuille: [292, 245], fin: [312, 330],
};
const ORDI = {
  L: 760, H: 336, logo: [56, 41, 23], fichier: [80, 47, 18], y0: 68, h: 38.6, cols: [54, 300, 560, 759], retrait: 16, texteY: 25, corps: 16.5, num: 27.5,
  titre: [40, 55, 24], plus: [700, 46, 20], c0: 104, pas: 48, curseurFeuille: [640, 236], fin: [706, 304],
};

function Pastille({ x, y, t, encre, fond, corps, className }: { x: number; y: number; t: string; encre: string; fond: string; corps: number; className?: string }) {
  const l = t.length * corps * 0.545 + 22;
  return (
    <g className={className}>
      <rect x={x - l} y={y - 14} width={l} height="28" rx="14" fill={fond} />
      <Texte x={x - l / 2} y={y + corps * 0.35} t={t} corps={corps} graisse={600} fill={encre} ancre="middle" />
    </g>
  );
}

function blocsClient(i: number, tel: boolean): Bloc[] {
  const n = CLIENTS[i].statut.length;
  if (tel) {
    const y = 106 + i * 54, l = n * 7.6 + 22;
    return [[22, y - 19, 38, 38, 19], [72, y - 15, 72, 13, 6.5], [72, y + 6, 48, 11, 5.5], [328 - l, y - 14, l, 28, 14]];
  }
  const y = 104 + i * 48, l = n * 8.2 + 24;
  return [[40, y - 18, 36, 36, 18], [94, y - 7, 92, 15, 7.5], [400, y - 6, 62, 13, 6.5], [720 - l, y - 14, l, 28, 14]];
}

export function Application({ tel, immobile, retenue }: { tel: boolean; immobile: boolean; retenue: boolean }) {
  const id = useId().replace(/:/g, "");
  const m = tel ? TEL : ORDI;

  const scene = useScene((tl, q) => {
    const [cx, cy] = m.curseurFeuille;
    const selection = { width: m.L - m.cols[0] + 30, height: m.H - m.y0 + 30 };
    gsap.set(q(".feuille"), { autoAlpha: 1 });
    gsap.set(q(".application, .tete, [class^=client-], .relance"), { autoAlpha: 0 });
    gsap.set(q(".a-relancer, .sq-tete, [class^=sq-client]"), { autoAlpha: 1 });
    gsap.set(q("[class^=sq-ligne]"), { autoAlpha: 0 });
    gsap.set(q(".curseur"), { x: m.cols[0] + 6, y: m.y0 + 8, autoAlpha: 0 });
    gsap.set(q(".selection"), { attr: { width: 0, height: 0 }, autoAlpha: 0 });
    tl.to(q(".curseur"), { autoAlpha: 1, duration: 0.2 }, 0.3)
      // Le curseur sélectionne tout le tableau.
      .set(q(".selection"), { autoAlpha: 1 }, 0.55)
      .to(q(".curseur"), { x: cx, y: cy, duration: 0.7, ease: "power2.inOut" }, 0.55)
      .to(q(".selection"), { attr: selection, duration: 0.7, ease: "power2.inOut" }, 0.55)
      .to(q(".selection, .curseur"), { autoAlpha: 0, duration: 0.25 }, 1.6);
    // Ligne par ligne, le fichier s'efface.
    FEUILLE.forEach((_, i) => {
      tl.to(q(`.ligne-${i}`), { autoAlpha: 0, duration: 0.2 }, 1.7 + i * 0.13).to(q(`.sq-ligne-${i}`), { autoAlpha: 1, duration: 0.2 }, 1.7 + i * 0.13);
    });
    // Les blocs se rangent, puis les clients apparaissent.
    tl.to(q(".feuille"), { autoAlpha: 0, duration: 0.35 }, 2.85)
      .to(q(".application"), { autoAlpha: 1, duration: 0.35 }, 2.9)
      .to(q(".sq-tete"), { autoAlpha: 0, duration: 0.25 }, 3.5)
      .to(q(".tete"), { autoAlpha: 1, duration: 0.25 }, 3.5);
    CLIENTS.forEach((_, i) => {
      tl.to(q(`.sq-client-${i}`), { autoAlpha: 0, duration: 0.25 }, 3.65 + i * 0.17).to(q(`.client-${i}`), { autoAlpha: 1, duration: 0.3 }, 3.65 + i * 0.17);
    });
    // On s'en sert tout de suite : un clic note la relance.
    tl.set(q(".curseur"), { x: m.fin[0] - 70, y: m.fin[1] - 90 }, 4.6)
      .to(q(".curseur"), { autoAlpha: 1, duration: 0.2 }, 4.7)
      .to(q(".curseur"), { x: m.fin[0], y: m.fin[1], duration: 0.6, ease: "power3.inOut" }, 4.75)
      .to(q(".curseur"), { scale: 0.86, duration: 0.1, repeat: 1, yoyo: true, transformOrigin: "0 0" }, 5.45)
      .to(q(".a-relancer"), { autoAlpha: 0, duration: 0.2 }, 5.55)
      .to(q(".relance"), { autoAlpha: 1, duration: 0.2 }, 5.55)
      .to({}, { duration: 0.2 });
  }, { immobile, retenue, variante: tel ? "telephone" : "ordinateur" });

  const corpsPastille = tel ? 14 : 15;
  const droite = tel ? 328 : 720;

  return (
    <div ref={scene}>
      <svg viewBox={`0 0 ${m.L} ${m.H}`} className="block w-full" aria-hidden="true">
        <defs>
          <Lueur id={`${id}l`} largeur={m.L} />
          <clipPath id={`${id}c`}><rect x="1.5" y="1.5" width={m.L - 3} height={m.H - 3} rx="27" /></clipPath>
        </defs>
        <Carte l={m.L} h={m.H} />
        <g className="application">
          <Squelette
            className="sq-tete opacity-0"
            lueur={`${id}l`}
            blocs={tel ? [[22, 38, 96, 18, 9], [291, 27, 38, 38, 19]] : [[40, 38, 110, 20, 10], [680, 26, 40, 40, 20]]}
          />
          <g className="tete">
            <Texte x={m.titre[0]} y={m.titre[1]} t="Clients" corps={m.titre[2]} graisse={600} />
            <circle cx={m.plus[0]} cy={m.plus[1]} r={m.plus[2]} fill={BLEU} />
            <Icone nom="plus" cx={m.plus[0]} cy={m.plus[1]} taille={18} fill="#fff" />
          </g>
          {CLIENTS.map((c, i) => {
            const y = m.c0 + i * m.pas;
            return (
              <g key={c.nom}>
                <Squelette className={`sq-client-${i} opacity-0`} lueur={`${id}l`} blocs={blocsClient(i, tel)} />
                <g className={`client-${i}`}>
                  <circle cx={tel ? 41 : 58} cy={y} r={tel ? 19 : 18} fill={c.rond} />
                  <Texte x={tel ? 41 : 58} y={y + 5.2} t={c.nom[0]} corps={15} graisse={600} ancre="middle" />
                  <Texte x={tel ? 72 : 94} y={tel ? y - 2.5 : y + 6} t={c.nom} corps={tel ? 16.5 : 17.5} graisse={600} />
                  <Texte x={tel ? 72 : 400} y={tel ? y + 17 : y + 6} t={c.montant} corps={tel ? 14.5 : 17} fill={GRIS} />
                  {i < 4 && <Pastille x={droite} y={y} t={c.statut} encre={c.encre} fond={c.fond} corps={corpsPastille} />}
                  {i === 4 && !immobile && <Pastille className="a-relancer opacity-0" x={droite} y={y} t={c.statut} encre={c.encre} fond={c.fond} corps={corpsPastille} />}
                </g>
                {i === 4 && <Pastille className="relance" x={droite} y={y} t="Relancé" {...VERT} corps={corpsPastille} />}
              </g>
            );
          })}
        </g>
        {!immobile && (
          <>
            <g clipPath={`url(#${id}c)`}>
              <g className="feuille">
                <Logo nom="sheets" cx={m.logo[0]} cy={m.logo[1]} taille={m.logo[2]} />
                <Texte x={m.fichier[0]} y={m.fichier[1]} t="suivi-clients-final-v3" corps={m.fichier[2]} graisse={500} />
                {FEUILLE.map((ligne, i) => {
                  const y = m.y0 + i * m.h;
                  return (
                    <g key={i}>
                      <g className={`ligne-${i}`}>
                        {ligne.map((t, j) => {
                          const fond = SURLIGNES[`${i}-${j}`];
                          return (
                            <g key={j}>
                              {fond && <rect x={m.cols[j]} y={y} width={m.cols[j + 1] - m.cols[j]} height={m.h} fill={fond} />}
                              {t && <Texte x={m.cols[j] + m.retrait} y={y + m.texteY} t={t} corps={m.corps} graisse={i === 0 ? 600 : 400} />}
                            </g>
                          );
                        })}
                        <Texte x={m.num} y={y + m.texteY - 0.5} t={String(i + 1)} corps={tel ? 12.5 : 13.5} fill="#8A8A94" ancre="middle" />
                      </g>
                      <Squelette
                        className={`sq-ligne-${i} opacity-0`}
                        lueur={`${id}l`}
                        blocs={ligne.flatMap((t, j): Bloc[] => {
                          const l = tel ? Math.min(t.length * 7.4, j < 2 ? 86 : 66) : t.length * 8.6;
                          return t ? [[m.cols[j] + m.retrait, y + (tel ? 14 : 12), l, 14, 7]] : [];
                        })}
                      />
                      <rect x="0" y={y} width={m.L} height="1" fill="#E4E4EA" />
                      {m.cols.slice(0, 3).map((x) => <rect key={x} x={x} y={y} width="1" height={m.h + 3} fill="#E4E4EA" />)}
                    </g>
                  );
                })}
              </g>
              <rect className="selection" x={m.cols[0]} y={m.y0} fill={BLEU} fillOpacity=".07" stroke={BLEU} strokeWidth="2.6" />
            </g>
            <rect x=".75" y=".75" width={m.L - 1.5} height={m.H - 1.5} rx="28" fill="none" stroke="#E6E6EC" strokeWidth="1.5" />
          </>
        )}
        <Curseur x={m.fin[0]} y={m.fin[1]} />
      </svg>
    </div>
  );
}
