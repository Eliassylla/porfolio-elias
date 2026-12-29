import { useId } from "react";
import gsap from "gsap";
import { BLEU, Carte, Curseur, GRIS, Icone, Logo, Lueur, Squelette, Texte, type Bloc } from "./dessin";
import { Pause } from "./Pause";
import { Postits } from "./Postits";
import { entrer, sortir } from "./passage";
import { raconterPostits, viderPostits } from "./suiviDevis";
import { useScene } from "./useScene";

const BLEUTE = { encre: "#1D4FD7", fond: "#E4ECFF" };
const AMBRE = { encre: "#9A5200", fond: "#FFEFD6" };
const NEUTRE = { encre: "#55555F", fond: "#EFEFF3" };
const VERT = { encre: "#0B7A3B", fond: "#E3F6EA" };
const ROUGE = { encre: "#B42318", fond: "#FFE4E1" };
const RONDS = ["#E4ECFF", "#FFEFD6", "#FDE7F8", "#E3F6EA", "#EFEFF3"];

const JAUNE = "#FFF3B0", PALE = "#DDF3E1", ROSE = "#FFD9D6";

type Fiche = { nom: string; detail: string; statut: string; encre: string; fond: string };
interface Tableur {
  fichier: string;
  colonnes: string[];
  /** Les cellules, écrites comme chacun les écrit : une ligne du tableur devient une fiche. */
  cellules: string[][];
  /** Cellules surlignées, par « ligne-colonne » ; `note` porte la marque d'un commentaire. */
  teintes: Record<string, string>;
  note: string;
  titre: string;
  fiches: Fiche[];
  /** La fiche que touche le dernier clic, et ce qu'il y note. */
  clic: number;
  apres: string;
}
const TABLEURS: Tableur[] = [
  {
    fichier: "suivi-clients-final-v3",
    colonnes: ["Client", "Montant", "Statut"],
    cellules: [
      ["Dupont", "1200", "devis parti ?"],
      ["MARTIN", "850 €", "à relancer !!"],
      ["Leroy", "640", "voir Paul"],
      ["Bernard", "2 400,00", "ok"],
      ["Petit", "300 ?", "en cours"],
    ],
    teintes: { "0-2": JAUNE, "1-2": ROSE, "3-2": PALE, "4-1": JAUNE },
    note: "2-2",
    titre: "Clients",
    fiches: [
      { nom: "Dupont", detail: "1 200 €", statut: "Devis envoyé", ...BLEUTE },
      { nom: "Martin", detail: "850 €", statut: "À relancer", ...ROUGE },
      { nom: "Leroy", detail: "640 €", statut: "En attente", ...NEUTRE },
      { nom: "Bernard", detail: "2 400 €", statut: "Payé", ...VERT },
      { nom: "Petit", detail: "300 €", statut: "En cours", ...AMBRE },
    ],
    clic: 1,
    apres: "Relancé",
  },
  {
    fichier: "planning-copie-2",
    colonnes: ["Chantier", "Jour", "Équipe"],
    cellules: [
      ["Rue Haute", "lundi", "Karim ?"],
      ["MARCHÉ", "3/03", "en retard"],
      ["Av. Foch", "mardi ?", "à confirmer"],
      ["Quai Nord", "jeudi", "ok"],
      ["Gare", "5 ou 6", "personne !!"],
    ],
    teintes: { "1-2": JAUNE, "3-2": PALE, "4-2": ROSE },
    note: "0-2",
    titre: "Chantiers",
    fiches: [
      { nom: "Rue Haute", detail: "Lundi 9 h", statut: "Prévu", ...BLEUTE },
      { nom: "Marché", detail: "Mardi 8 h", statut: "En cours", ...AMBRE },
      { nom: "Avenue Foch", detail: "Mardi 14 h", statut: "À confirmer", ...NEUTRE },
      { nom: "Quai Nord", detail: "Jeudi 9 h", statut: "Terminé", ...VERT },
      { nom: "Gare", detail: "Vendredi 8 h", statut: "À attribuer", ...ROUGE },
    ],
    clic: 2,
    apres: "Confirmé",
  },
];
/** Un tableur, des post-it, un autre tableur : l'outil de départ change d'un exemple à l'autre. */
const EXEMPLES: (Tableur | "postits")[] = [TABLEURS[0], "postits", TABLEURS[1]];
/** Les longueurs du premier exemple, pour le squelette d'attente. */
const LONGUEURS = TABLEURS[0].fiches.map((f) => f.statut.length);

/** Avant, la carte attend en squelette ; à cet instant, le tableur est lisible. */
const TABLEUR_PRET = 1.2;
const GRILLE = "#DFDFE6", BORD = "#F6F6F9", REPERE = "#8A8A94";

/** Les lignes du tableur et les fiches ont le même centre : chacune se transforme sur place. `y` : lettres, en-tête, première ligne. */
const TEL = {
  L: 350, H: 362, logo: [32, 23, 18], fichier: [49, 28.5, 15.5], y: [44, 62, 84], h: 52, cols: [34, 146, 230, 350], retrait: 9, corps: 14.5, num: 17,
  titre: [22, 53, 21], plus: [310, 46, 19], rond: [41, 19], nom: [72, -2.5, 16.5], detail: [72, 17, 14.5], droite: 328, pastille: 14, curseurFeuille: [318, 322], fin: [308, 6],
};
const ORDI = {
  L: 760, H: 336, logo: [40, 22, 19], fichier: [58, 28, 16.5], y: [43, 60, 80], h: 48, cols: [54, 386, 580, 760], retrait: 14, corps: 16.5, num: 27,
  titre: [40, 55, 24], plus: [700, 46, 20], rond: [58, 18], nom: [94, 6, 17.5], detail: [400, 6, 17], droite: 720, pastille: 15, curseurFeuille: [716, 304], fin: [706, 8],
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

interface OutilProps { tableur: Tableur; m: typeof TEL; centre: (i: number) => number; immobile: boolean }
/** Le tableur, et les fiches qu'il devient. */
function Outil({ tableur, m, centre, immobile }: OutilProps) {
  const { fichier, colonnes, cellules, teintes, note, fiches, clic, apres } = tableur;
  const [yLettres, yEntete, yLignes] = m.y;
  const traits = (y: number, h: number) => m.cols.slice(0, 3).map((x) => <rect key={x} x={x} y={y} width="1" height={h} fill={GRILLE} />);
  return (
    <>
      {fiches.map((c, i) => {
        const y = centre(i);
        return (
          <g key={i} className={`ligne-${i}`}>
            <g className={`rond-${i}`}>
              <circle cx={m.rond[0]} cy={y} r={m.rond[1]} fill={RONDS[i]} />
              <Texte x={m.rond[0]} y={y + 5.2} t={c.nom[0]} corps={15} graisse={600} ancre="middle" />
            </g>
            <g className={`textes-${i}`}>
              <Texte x={m.nom[0]} y={y + m.nom[1]} t={c.nom} corps={m.nom[2]} graisse={600} />
              <Texte x={m.detail[0]} y={y + m.detail[1]} t={c.detail} corps={m.detail[2]} fill={GRIS} />
            </g>
            <g className={`pastille-${i}`}>
              {i !== clic && <Pastille x={m.droite} y={y} t={c.statut} encre={c.encre} fond={c.fond} corps={m.pastille} />}
              {i === clic && !immobile && <Pastille className="avant opacity-0" x={m.droite} y={y} t={c.statut} encre={c.encre} fond={c.fond} corps={m.pastille} />}
            </g>
            {i === clic && <Pastille className="apres" x={m.droite} y={y} t={apres} {...VERT} corps={m.pastille} />}
          </g>
        );
      })}
      {!immobile && (
        <>
          <g className="entete">
            <Logo nom="sheets" cx={m.logo[0]} cy={m.logo[1]} taille={m.logo[2]} />
            <Texte x={m.fichier[0]} y={m.fichier[1]} t={fichier} corps={m.fichier[2]} graisse={500} />
            <rect x="0" y={yLettres} width={m.L} height={yEntete - yLettres} fill={BORD} />
            <rect x="0" y={yEntete} width={m.cols[0]} height={yLignes - yEntete} fill={BORD} />
            {["A", "B", "C"].map((l, j) => (
              <g key={l}>
                <Texte x={(m.cols[j] + m.cols[j + 1]) / 2} y={(yLettres + yEntete) / 2 + 4} t={l} corps={11.5} fill={REPERE} ancre="middle" />
                <Texte x={m.cols[j] + m.retrait} y={(yEntete + yLignes) / 2 + 5} t={colonnes[j]} corps={m.corps - 0.5} graisse={600} />
              </g>
            ))}
            <Texte x={m.num} y={(yEntete + yLignes) / 2 + 4.5} t="1" corps={12.5} fill={REPERE} ancre="middle" />
            {[yLettres, yEntete].map((y) => <rect key={y} x="0" y={y} width={m.L} height="1" fill={GRILLE} />)}
            {traits(yLettres, yLignes - yLettres)}
            {/* La ligne vide qui dépasse sous le tableau. */}
            <rect x="0" y={yLignes + 5 * m.h} width={m.cols[0]} height={m.h} fill={BORD} />
            {traits(yLignes + 5 * m.h, m.h)}
          </g>
          {cellules.map((ligne, i) => {
            const y = yLignes + i * m.h;
            return (
              <g key={i} className={`rangee-${i}`}>
                <g className={`grille-${i}`}>
                  <rect x="0" y={y} width={m.cols[0]} height={m.h} fill={BORD} />
                  {ligne.map((_, j) => teintes[`${i}-${j}`] && (
                    <rect key={j} x={m.cols[j]} y={y} width={m.cols[j + 1] - m.cols[j]} height={m.h} fill={teintes[`${i}-${j}`]} />
                  ))}
                  <rect x="0" y={y} width={m.L} height="1" fill={GRILLE} />
                  <rect x="0" y={y + m.h} width={m.L} height="1" fill={GRILLE} />
                  {traits(y, m.h)}
                  {ligne.map((_, j) => note === `${i}-${j}` && <path key={j} d={`M${m.cols[j + 1] - 10} ${y + 1}h10v10z`} fill="#F5A300" />)}
                  <Texte x={m.num} y={centre(i) + 4.5} t={String(i + 2)} corps={12.5} fill={REPERE} ancre="middle" />
                </g>
                <g className={`cellules-${i}`}>
                  {ligne.map((t, j) => {
                    // Un tableur aligne les nombres à droite et le texte à gauche.
                    const nombre = /^\d+$/.test(t);
                    return <Texte key={j} x={nombre ? m.cols[j + 1] - m.retrait : m.cols[j] + m.retrait} y={centre(i) + 5.2} t={t} corps={m.corps} ancre={nombre ? "end" : "start"} />;
                  })}
                </g>
              </g>
            );
          })}
          <g className="selection opacity-0" fill={BLEU}>
            <rect className="plage-colonnes" x={m.cols[0]} y={yLettres} height={yEntete - yLettres} fillOpacity=".14" />
            <rect className="plage-lignes" x="0" y={yLignes} width={m.cols[0]} fillOpacity=".14" />
            <rect className="plage" x={m.cols[0] + 0.5} y={yLignes + 0.5} fillOpacity=".06" stroke={BLEU} strokeWidth="2.2" />
          </g>
        </>
      )}
    </>
  );
}

export function Application({ tel, immobile, retenue }: { tel: boolean; immobile: boolean; retenue: boolean }) {
  const id = useId().replace(/:/g, "");
  const m = tel ? TEL : ORDI;
  const [yLettres, yEntete, yLignes] = m.y;
  const centre = (i: number) => yLignes + (i + 0.5) * m.h;
  const largeur = (i: number) => LONGUEURS[i] * m.pastille * 0.545 + 22;

  const blocsFiche = (i: number): Bloc[] => {
    const y = centre(i), [rx, r] = m.rond;
    const textes: Bloc[] = tel ? [[72, y - 15, 72, 13, 6.5], [72, y + 6, 48, 11, 5.5]] : [[94, y - 7, 92, 15, 7.5], [400, y - 6, 62, 13, 6.5]];
    return [[rx - r, y - r, 2 * r, 2 * r, r], ...textes];
  };

  const { carte, exemple, enPause, basculer } = useScene(
    (tl, q, { exemple: n, premiere }) => {
      const choix = EXEMPLES[n];
      if (choix === "postits") return raconterPostits(tl, q, tel);
      const [cx, cy] = m.curseurFeuille, fx = m.fin[0], fy = centre(choix.clic) + m.fin[1];
      const t = TABLEUR_PRET;
      gsap.set(q(".avant"), { autoAlpha: 1 });
      gsap.set(q(".tete, [class^=rond-], [class^=textes-], [class^=pastille-], .apres, .selection"), { autoAlpha: 0 });
      gsap.set(q(".curseur"), { x: m.cols[0] + 8, y: yLignes + 8, autoAlpha: 0 });
      gsap.set(q("[class^=sq-]"), { autoAlpha: premiere ? 1 : 0 });
      gsap.set(q(".entete, [class^=grille-], [class^=cellules-]"), { autoAlpha: premiere ? 0 : 1 });
      if (premiere) {
        // La carte attendait en squelette : la grille le remplace, ligne après ligne.
        tl.to(q(".sq-tete"), { autoAlpha: 0, duration: 0.2 }, 0.2).to(q(".entete"), { autoAlpha: 1, duration: 0.25 }, 0.25);
        [0, 1, 2, 3, 4].forEach((i) => {
          tl.to(q(`.sq-fiche-${i}, .sq-pastille-${i}`), { autoAlpha: 0, duration: 0.18 }, 0.3 + i * 0.11)
            .to(q(`.grille-${i}, .cellules-${i}`), { autoAlpha: 1, duration: 0.25 }, 0.38 + i * 0.11);
        });
      } else {
        entrer(tl, [".entete", ...[0, 1, 2, 3, 4].map((i) => `.rangee-${i}`)].map((c) => q(c)), m.H, 0);
      }
      tl.to(q(".curseur"), { autoAlpha: 1, duration: 0.2 }, t + 0.3)
        // Le curseur sélectionne tout le tableau.
        .set(q(".selection"), { autoAlpha: 1 }, t + 0.55)
        .fromTo(q(".plage"), { attr: { width: 0, height: 0 } }, { attr: { width: m.L - m.cols[0] - 2, height: 5 * m.h }, duration: 0.7, ease: "power2.inOut" }, t + 0.55)
        .fromTo(q(".plage-colonnes"), { attr: { width: 0 } }, { attr: { width: m.L - m.cols[0] }, duration: 0.7, ease: "power2.inOut" }, t + 0.55)
        .fromTo(q(".plage-lignes"), { attr: { height: 0 } }, { attr: { height: 5 * m.h }, duration: 0.7, ease: "power2.inOut" }, t + 0.55)
        .to(q(".curseur"), { x: cx, y: cy, duration: 0.7, ease: "power2.inOut" }, t + 0.55)
        .to(q(".selection, .curseur"), { autoAlpha: 0, duration: 0.25 }, t + 1.6)
        .to(q(".entete"), { autoAlpha: 0, duration: 0.25 }, t + 1.75)
        .to(q(".tete"), { autoAlpha: 1, duration: 0.3 }, t + 1.95);
      // Sur place, chaque ligne devient une fiche : la grille s'efface, les mots se rangent, le statut prend sa couleur.
      [0, 1, 2, 3, 4].forEach((i) => {
        const d = t + 1.85 + i * 0.3;
        tl.to(q(`.grille-${i}`), { autoAlpha: 0, duration: 0.25 }, d)
          .to(q(`.cellules-${i}`), { autoAlpha: 0, x: 12, duration: 0.2, ease: "power1.in" }, d)
          .fromTo(q(`.rond-${i}`), { scale: 0.4, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "power2.out" }, d + 0.15)
          .fromTo(q(`.textes-${i}`), { x: -16 }, { autoAlpha: 1, x: 0, duration: 0.35, ease: "power2.out" }, d + 0.18)
          .fromTo(q(`.pastille-${i}`), { scale: 0.5, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)" }, d + 0.42);
      });
      // On s'en sert tout de suite : un clic change un statut.
      const u = t + 4.3;
      tl.set(q(".curseur"), { x: fx - 70, y: fy + (choix.clic > 2 ? -90 : 90) }, u)
        .to(q(".curseur"), { autoAlpha: 1, duration: 0.2 }, u + 0.1)
        .to(q(".curseur"), { x: fx, y: fy, duration: 0.6, ease: "power3.inOut" }, u + 0.15)
        .to(q(".curseur"), { scale: 0.86, duration: 0.1, repeat: 1, yoyo: true, transformOrigin: "0 0" }, u + 0.85)
        .to(q(".avant"), { autoAlpha: 0, duration: 0.2 }, u + 0.95)
        .to(q(".apres"), { autoAlpha: 1, duration: 0.2 }, u + 0.95);
    },
    // Les fiches laissent la place, de haut en bas.
    (tl, q, { exemple: n, debut }) => {
      if (EXEMPLES[n] === "postits") return viderPostits(tl, q, debut);
      tl.to(q(".curseur"), { autoAlpha: 0, duration: 0.25 }, debut);
      sortir(tl, [".tete", ...[0, 1, 2, 3, 4].map((i) => `.ligne-${i}`)].map((c) => q(c)), m.H, debut);
    },
    { immobile, retenue, exemples: EXEMPLES.length },
  );
  const choix = EXEMPLES[exemple];
  const tableur = choix === "postits" ? null : choix;

  return (
    <div ref={carte} className="relative">
      <svg viewBox={`0 0 ${m.L} ${m.H}`} className="block w-full" aria-hidden="true">
        <defs>
          <Lueur id={`${id}l`} largeur={m.L} />
          <clipPath id={`${id}c`}><rect x="1.5" y="1.5" width={m.L - 3} height={m.H - 3} rx="27" /></clipPath>
        </defs>
        <Carte l={m.L} h={m.H} />
        <g clipPath={`url(#${id}c)`}>
          <Squelette
            className="sq-tete opacity-0"
            lueur={`${id}l`}
            blocs={tel ? [[22, 38, 96, 18, 9], [291, 27, 38, 38, 19]] : [[40, 38, 110, 20, 10], [680, 26, 40, 40, 20]]}
          />
          <g className="tete">
            <Texte x={m.titre[0]} y={m.titre[1]} t={tableur?.titre ?? "Devis"} corps={m.titre[2]} graisse={600} />
            <circle cx={m.plus[0]} cy={m.plus[1]} r={m.plus[2]} fill={BLEU} />
            <Icone nom="plus" cx={m.plus[0]} cy={m.plus[1]} taille={18} fill="#fff" />
          </g>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <Squelette className={`sq-fiche-${i} opacity-0`} lueur={`${id}l`} blocs={blocsFiche(i)} />
              <Squelette className={`sq-pastille-${i} opacity-0`} lueur={`${id}l`} blocs={[[m.droite - largeur(i), centre(i) - 14, largeur(i), 28, 14]]} />
            </g>
          ))}
          {tableur ? <Outil key={exemple} {...{ tableur, m, centre, immobile }} /> : <Postits tel={tel} />}
        </g>
        {!immobile && <rect x=".75" y=".75" width={m.L - 1.5} height={m.H - 1.5} rx="28" fill="none" stroke="#E6E6EC" strokeWidth="1.5" />}
        <Curseur x={m.fin[0]} y={centre(TABLEURS[0].clic) + m.fin[1]} />
      </svg>
      {!immobile && <Pause nom="Application sur mesure" enPause={enPause} basculer={basculer} />}
    </div>
  );
}
