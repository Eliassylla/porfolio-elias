import { useId } from "react";
import gsap from "gsap";
import { BLEU, Carte, Curseur, GRIS, Icone, Logo, Lueur, Squelette, Texte, type Bloc } from "./dessin";
import { Pause } from "./Pause";
import { useScene } from "./useScene";

const SURLIGNES: Record<string, string> = { "2-1": "#FFF3B0", "3-1": "#FFD9D6", "3-2": "#FFD9D6", "5-0": "#DDF3E1", "6-1": "#FFF3B0" };

const BLEUTE = { encre: "#1D4FD7", fond: "#E4ECFF" };
const AMBRE = { encre: "#9A5200", fond: "#FFEFD6" };
const NEUTRE = { encre: "#55555F", fond: "#EFEFF3" };
const VERT = { encre: "#0B7A3B", fond: "#E3F6EA" };
const ROUGE = { encre: "#B42318", fond: "#FFE4E1" };
const RONDS = ["#E4ECFF", "#FFEFD6", "#FDE7F8", "#E3F6EA", "#EFEFF3"];

type Fiche = { nom: string; detail: string; statut: string; encre: string; fond: string };
/** Le tableur en désordre, puis l'application qui le remplace ; `apres` est ce que note le dernier clic. */
const EXEMPLES: { fichier: string; feuille: string[][]; titre: string; fiches: Fiche[]; apres: string }[] = [
  {
    fichier: "suivi-clients-final-v3",
    feuille: [
      ["Client", "Statut", "Montant"],
      ["Dupont", "devis envoyé ?", "1200"],
      ["MARTIN", "en cours", "850 €"],
      ["Leroy", "voir avec Paul", "640"],
      ["", "", ""],
      ["Bernard", "ok", "2 400,00"],
      ["Petit", "à relancer !!", "300 ?"],
    ],
    titre: "Clients",
    fiches: [
      { nom: "Dupont", detail: "1 200 €", statut: "Devis envoyé", ...BLEUTE },
      { nom: "Martin", detail: "850 €", statut: "En cours", ...AMBRE },
      { nom: "Leroy", detail: "640 €", statut: "En attente", ...NEUTRE },
      { nom: "Bernard", detail: "2 400 €", statut: "Payé", ...VERT },
      { nom: "Petit", detail: "300 €", statut: "À relancer", ...ROUGE },
    ],
    apres: "Relancé",
  },
  {
    fichier: "planning-copie-2",
    feuille: [
      ["Chantier", "Équipe", "Jour"],
      ["Rue Haute", "Karim ?", "lundi"],
      ["MARCHÉ", "en retard", "3/03"],
      ["Av. Foch", "à confirmer", "mardi ?"],
      ["", "", ""],
      ["Quai Nord", "ok", "jeudi"],
      ["Gare", "personne !!", "5 ou 6"],
    ],
    titre: "Chantiers",
    fiches: [
      { nom: "Rue Haute", detail: "Lundi 9 h", statut: "Prévu", ...BLEUTE },
      { nom: "Marché", detail: "Mardi 8 h", statut: "En cours", ...AMBRE },
      { nom: "Avenue Foch", detail: "Mardi 14 h", statut: "À confirmer", ...NEUTRE },
      { nom: "Quai Nord", detail: "Jeudi 9 h", statut: "Terminé", ...VERT },
      { nom: "Gare", detail: "Vendredi 8 h", statut: "À attribuer", ...ROUGE },
    ],
    apres: "Attribué",
  },
  {
    fichier: "stock-atelier-ancien",
    feuille: [
      ["Article", "Reste", "Rayon"],
      ["Vis 6 mm", "40 ou 60 ?", "B2"],
      ["PEINTURE", "presque vide", "C1"],
      ["Joints", "à compter", "B2 ?"],
      ["", "", ""],
      ["Colle", "ok", "A3"],
      ["Rouleaux", "plus rien !!", "C ?"],
    ],
    titre: "Stock",
    fiches: [
      { nom: "Vis 6 mm", detail: "60 pièces", statut: "En stock", ...VERT },
      { nom: "Peinture", detail: "2 pots", statut: "Stock bas", ...AMBRE },
      { nom: "Joints", detail: "25 pièces", statut: "Compté", ...NEUTRE },
      { nom: "Colle", detail: "12 tubes", statut: "En stock", ...VERT },
      { nom: "Rouleaux", detail: "0 pièce", statut: "À commander", ...ROUGE },
    ],
    apres: "Commandé",
  },
];
/** Le squelette garde les longueurs du premier exemple : il ne bouge pas d'un exemple à l'autre. */
const { feuille: FEUILLE, fiches: FICHES } = EXEMPLES[0];

/** Avant, la carte attend en squelette ; à cet instant, le tableur est lisible. */
const TABLEUR_PRET = 0.6;

const TEL = {
  L: 350, H: 362, logo: [37, 38, 21], fichier: [58, 43.5, 16], y0: 66, h: 42, cols: [34, 146, 262, 349], retrait: 9, texteY: 26.5, corps: 14.5, num: 17.5,
  titre: [22, 53, 21], plus: [310, 46, 19], c0: 106, pas: 54, curseurFeuille: [292, 245], fin: [312, 330],
};
const ORDI = {
  L: 760, H: 336, logo: [56, 41, 23], fichier: [80, 47, 18], y0: 68, h: 38.6, cols: [54, 300, 560, 759], retrait: 16, texteY: 25, corps: 16.5, num: 27.5,
  titre: [40, 55, 24], plus: [700, 46, 20], c0: 104, pas: 48, curseurFeuille: [640, 236], fin: [706, 304],
};

function Pastille({ x, y, t, encre, fond, corps, className }: { x: number; y: number; t: string; encre: string; fond: string; corps: number; className?: string }) {
  // Un « m » est bien plus large que les autres lettres.
  const l = (t.length * 0.545 + (t.match(/m/g)?.length ?? 0) * 0.32) * corps + 22;
  return (
    <g className={className}>
      <rect x={x - l} y={y - 14} width={l} height="28" rx="14" fill={fond} />
      <Texte x={x - l / 2} y={y + corps * 0.35} t={t} corps={corps} graisse={600} fill={encre} ancre="middle" />
    </g>
  );
}

function blocsFiche(i: number, tel: boolean): Bloc[] {
  const n = FICHES[i].statut.length;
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

  const raconter = (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => {
    const [cx, cy] = m.curseurFeuille;
    const t = TABLEUR_PRET;
    const selection = { width: m.L - m.cols[0] + 30, height: m.H - m.y0 + 30 };
    gsap.set(q(".feuille, [class^=sq-], .avant"), { autoAlpha: 1 });
    gsap.set(q(".application, .fichier, [class^=ligne-], .tete, [class^=fiche-], .apres"), { autoAlpha: 0 });
    gsap.set(q(".curseur"), { x: m.cols[0] + 6, y: m.y0 + 8, autoAlpha: 0 });
    gsap.set(q(".selection"), { attr: { width: 0, height: 0 }, autoAlpha: 0 });
    // Le squelette laisse place au fichier.
    tl.to(q(".sq-fichier, [class^=sq-ligne]"), { autoAlpha: 0, duration: 0.25, stagger: 0.04 }, 0.2)
      .to(q(".fichier, [class^=ligne-]"), { autoAlpha: 1, duration: 0.25, stagger: 0.04 }, 0.2)
      .to(q(".curseur"), { autoAlpha: 1, duration: 0.2 }, t + 0.3)
      // Le curseur sélectionne tout le tableau.
      .set(q(".selection"), { autoAlpha: 1 }, t + 0.55)
      .to(q(".curseur"), { x: cx, y: cy, duration: 0.7, ease: "power2.inOut" }, t + 0.55)
      .to(q(".selection"), { attr: selection, duration: 0.7, ease: "power2.inOut" }, t + 0.55)
      .to(q(".selection, .curseur"), { autoAlpha: 0, duration: 0.25 }, t + 1.6);
    // Ligne par ligne, le fichier s'efface.
    FEUILLE.forEach((_, i) => {
      tl.to(q(`.ligne-${i}`), { autoAlpha: 0, duration: 0.2 }, t + 1.7 + i * 0.13).to(q(`.sq-ligne-${i}`), { autoAlpha: 1, duration: 0.2 }, t + 1.7 + i * 0.13);
    });
    // Les blocs se rangent, puis les fiches apparaissent.
    tl.to(q(".feuille"), { autoAlpha: 0, duration: 0.35 }, t + 2.85)
      .to(q(".application"), { autoAlpha: 1, duration: 0.35 }, t + 2.9)
      .to(q(".sq-tete"), { autoAlpha: 0, duration: 0.25 }, t + 3.5)
      .to(q(".tete"), { autoAlpha: 1, duration: 0.25 }, t + 3.5);
    FICHES.forEach((_, i) => {
      tl.to(q(`.sq-fiche-${i}`), { autoAlpha: 0, duration: 0.25 }, t + 3.65 + i * 0.17).to(q(`.fiche-${i}`), { autoAlpha: 1, duration: 0.3 }, t + 3.65 + i * 0.17);
    });
    // On s'en sert tout de suite : un clic change le dernier statut.
    tl.set(q(".curseur"), { x: m.fin[0] - 70, y: m.fin[1] - 90 }, t + 4.6)
      .to(q(".curseur"), { autoAlpha: 1, duration: 0.2 }, t + 4.7)
      .to(q(".curseur"), { x: m.fin[0], y: m.fin[1], duration: 0.6, ease: "power3.inOut" }, t + 4.75)
      .to(q(".curseur"), { scale: 0.86, duration: 0.1, repeat: 1, yoyo: true, transformOrigin: "0 0" }, t + 5.45)
      .to(q(".avant"), { autoAlpha: 0, duration: 0.2 }, t + 5.55)
      .to(q(".apres"), { autoAlpha: 1, duration: 0.2 }, t + 5.55);
  };
  // Les fiches redeviennent des blocs gris, puis le tableur suivant, en squelette, prend leur place.
  const vider = (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, t: number) => {
    tl.set(q(".fichier, [class^=ligne-]"), { autoAlpha: 0 }, t)
      .set(q(".sq-fichier, [class^=sq-ligne]"), { autoAlpha: 1 }, t)
      .to(q(".tete, [class^=fiche-], .apres, .curseur"), { autoAlpha: 0, duration: 0.25 }, t)
      .to(q(".sq-tete, [class^=sq-fiche-]"), { autoAlpha: 1, duration: 0.25 }, t)
      .to(q(".application"), { autoAlpha: 0, duration: 0.3 }, t + 0.45)
      .to(q(".feuille"), { autoAlpha: 1, duration: 0.3 }, t + 0.45);
  };
  const { carte, exemple, enPause, basculer } = useScene(raconter, vider, { immobile, retenue, exemples: EXEMPLES.length });
  const { fichier, feuille, titre, fiches, apres } = EXEMPLES[exemple];

  const corpsPastille = tel ? 14 : 15;
  const droite = tel ? 328 : 720;

  return (
    <div ref={carte} className="relative">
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
            <Texte x={m.titre[0]} y={m.titre[1]} t={titre} corps={m.titre[2]} graisse={600} />
            <circle cx={m.plus[0]} cy={m.plus[1]} r={m.plus[2]} fill={BLEU} />
            <Icone nom="plus" cx={m.plus[0]} cy={m.plus[1]} taille={18} fill="#fff" />
          </g>
          {fiches.map((c, i) => {
            const y = m.c0 + i * m.pas;
            return (
              <g key={i}>
                <Squelette className={`sq-fiche-${i} opacity-0`} lueur={`${id}l`} blocs={blocsFiche(i, tel)} />
                <g className={`fiche-${i}`}>
                  <circle cx={tel ? 41 : 58} cy={y} r={tel ? 19 : 18} fill={RONDS[i]} />
                  <Texte x={tel ? 41 : 58} y={y + 5.2} t={c.nom[0]} corps={15} graisse={600} ancre="middle" />
                  <Texte x={tel ? 72 : 94} y={tel ? y - 2.5 : y + 6} t={c.nom} corps={tel ? 16.5 : 17.5} graisse={600} />
                  <Texte x={tel ? 72 : 400} y={tel ? y + 17 : y + 6} t={c.detail} corps={tel ? 14.5 : 17} fill={GRIS} />
                  {i < 4 && <Pastille x={droite} y={y} t={c.statut} encre={c.encre} fond={c.fond} corps={corpsPastille} />}
                  {i === 4 && !immobile && <Pastille className="avant opacity-0" x={droite} y={y} t={c.statut} encre={c.encre} fond={c.fond} corps={corpsPastille} />}
                </g>
                {i === 4 && <Pastille className="apres" x={droite} y={y} t={apres} {...VERT} corps={corpsPastille} />}
              </g>
            );
          })}
        </g>
        {!immobile && (
          <>
            <g clipPath={`url(#${id}c)`}>
              <g className="feuille">
                <g className="fichier">
                  <Logo nom="sheets" cx={m.logo[0]} cy={m.logo[1]} taille={m.logo[2]} />
                  <Texte x={m.fichier[0]} y={m.fichier[1]} t={fichier} corps={m.fichier[2]} graisse={500} />
                </g>
                <Squelette
                  className="sq-fichier opacity-0"
                  lueur={`${id}l`}
                  blocs={[[m.logo[0] - m.logo[2] / 2, m.logo[1] - m.logo[2] / 2, m.logo[2], m.logo[2], 6], [m.fichier[0], m.logo[1] - 7, m.fichier[2] * 10, 14, 7]]}
                />
                {feuille.map((ligne, i) => {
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
                        blocs={FEUILLE[i].flatMap((t, j): Bloc[] => {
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
      {!immobile && <Pause nom="Application sur mesure" enPause={enPause} basculer={basculer} />}
    </div>
  );
}
