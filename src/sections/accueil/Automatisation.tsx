import { useId } from "react";
import gsap from "gsap";
import { BLEU, Carte, Coche, Curseur, GRIS, Icone, Logo, Lueur, Squelette, Texte } from "./dessin";
import type { LOGOS } from "./traces";
import { Pause } from "./Pause";
import { useScene } from "./useScene";

type NomLogo = keyof typeof LOGOS;
type Ligne = { logos: NomLogo[]; nom: string };
type Etape = { logo: NomLogo; fait: string; detail: string };

const FACTURES: Ligne = { logos: ["sheets", "gmail", "slack"], nom: "Relancer les factures" };
const DEMANDES: Ligne = { logos: ["gmail", "slack"], nom: "Trier les demandes" };
const RAPPORT: Ligne = { logos: ["sheets", "notion"], nom: "Rapport du mois" };
const ACCUEIL: Ligne = { logos: ["notion", "drive", "gmail"], nom: "Accueillir un client" };
const RECUS: Ligne = { logos: ["stripe", "sheets", "whatsapp"], nom: "Envoyer les reçus" };

/** Le curseur active la première ligne ; dans l'exemple suivant, elle est descendue et reste active. */
const EXEMPLES: { liste: Ligne[]; outils: Etape[] }[] = [
  {
    liste: [FACTURES, DEMANDES, RAPPORT],
    outils: [
      { logo: "sheets", fait: "Retards trouvés", detail: "3 factures" },
      { logo: "gmail", fait: "Relances envoyées", detail: "3 mails" },
      { logo: "slack", fait: "Équipe prévenue", detail: "1 message" },
    ],
  },
  {
    liste: [ACCUEIL, FACTURES, DEMANDES],
    outils: [
      { logo: "notion", fait: "Fiche créée", detail: "1 client" },
      { logo: "drive", fait: "Dossier prêt", detail: "4 fichiers" },
      { logo: "gmail", fait: "Bienvenue envoyée", detail: "1 mail" },
    ],
  },
  {
    liste: [RECUS, ACCUEIL, FACTURES],
    outils: [
      { logo: "stripe", fait: "Paiement reçu", detail: "850 €" },
      { logo: "sheets", fait: "Suivi à jour", detail: "1 ligne" },
      { logo: "whatsapp", fait: "Reçu envoyé", detail: "1 message" },
    ],
  },
];
/** Le squelette d'une ligne : combien de logos, et la longueur du nom. Le même pour tous les exemples. */
const BLOCS = [[3, 10.5], [2, 9], [2, 7.5]];

/** Avant, la carte attend en squelette ; à cet instant, la liste est lisible. */
const LISTE_PRETE = 0.6;

const TEL = {
  L: 350, H: 362, titre: [22, 54, 19.5], y0: 122, pas: 76, logoX: 37, logoPas: 24, r: 17, logo: 13.5, nomX: 110, corps: 16,
  inter: { x: 284, l: 44, h: 26, off: 297, on: 315, r: 10.5, halo: [279, 104, 54, 36] }, depart: [236, 300], cible: [312, 124], curseur: 0.68,
};
const ORDI = {
  L: 760, H: 336, titre: [40, 60, 23], y0: 128, pas: 74, logoX: 61, logoPas: 32, r: 23.5, logo: 19, nomX: 176, corps: 18,
  inter: { x: 666, l: 52, h: 32, off: 682, on: 702, r: 13, halo: [660, 106, 64, 44] }, depart: [570, 270], cible: [696, 134], curseur: 0.8,
};

function Outil({ etape, i, tel, lueur }: { etape: Etape; i: number; tel: boolean; lueur: string }) {
  const { logo, fait, detail } = etape;
  if (tel) {
    const y = 20 + i * 110;
    return (
      <>
        <rect x="3" y={y} width="344" height="94" rx="26" fill="#fff" stroke="#E6E6EC" strokeWidth="1.5" />
        <Squelette className={`sq-logo-${i} opacity-0`} lueur={lueur} blocs={[[19, y + 25, 44, 44, 14]]} />
        <Squelette className={`sq-texte-${i} opacity-0`} lueur={lueur} blocs={[[79, y + 29, 150, 14, 7], [79, y + 53, 88, 12, 6]]} />
        <g className={`logo-${i}`}>
          <rect x="19" y={y + 25} width="44" height="44" rx="14" fill="#F4F4F7" />
          <Logo nom={logo} cx={41} cy={y + 47} taille={22} />
        </g>
        <g className={`texte-${i}`}>
          <Texte x={79} y={y + 43} t={fait} corps={17} graisse={600} />
          <Texte x={79} y={y + 65.5} t={detail} corps={14.5} fill={GRIS} />
        </g>
        <g className={`tour-${i} opacity-0`}><Icone nom="tour" cx={319} cy={y + 47} taille={23} fill={BLEU} /></g>
        <g className={`coche-${i}`}><Coche cx={319} cy={y + 47} r={11.5} /></g>
      </>
    );
  }
  const x = i * 262, cx = x + 118;
  return (
    <>
      <rect x={x + 0.75} y="48" width="234.5" height="240" rx="28" fill="#fff" stroke="#E6E6EC" strokeWidth="1.5" />
      <Squelette className={`sq-logo-${i} opacity-0`} lueur={lueur} blocs={[[cx - 34, 82, 68, 68, 20]]} />
      <Squelette className={`sq-texte-${i} opacity-0`} lueur={lueur} blocs={[[cx - 78, 175, 156, 16, 8], [cx - 46, 204, 92, 13, 6.5]]} />
      <g className={`logo-${i}`}>
        <rect x={cx - 34} y="82" width="68" height="68" rx="20" fill="#F4F4F7" />
        <Logo nom={logo} cx={cx} cy={116} taille={33} />
      </g>
      <g className={`texte-${i}`}>
        <Texte x={cx} y={190} t={fait} corps={18.5} graisse={600} ancre="middle" />
        <Texte x={cx} y={216} t={detail} corps={16} fill={GRIS} ancre="middle" />
      </g>
      <g className={`tour-${i} opacity-0`}><Icone nom="tour" cx={cx} cy={252} taille={26} fill={BLEU} /></g>
      <g className={`coche-${i}`}><Coche cx={cx} cy={252} r={13} /></g>
    </>
  );
}

export function Automatisation({ tel, immobile, retenue }: { tel: boolean; immobile: boolean; retenue: boolean }) {
  const lueur = useId().replace(/:/g, "");
  const m = tel ? TEL : ORDI;

  const raconter = (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => {
    const caches = [0, 1, 2].flatMap((i) => [`.logo-${i}`, `.texte-${i}`, `.coche-${i}`, `.lien-${i}`]);
    gsap.set(q(".liste"), { autoAlpha: 1 });
    gsap.set(q(".outils"), { autoAlpha: 0 });
    gsap.set(q(caches.join(",")), { autoAlpha: 0 });
    gsap.set(q("[class^=sq-]"), { autoAlpha: 1 });
    gsap.set(q("[class^=rang-]"), { autoAlpha: 0 });
    gsap.set(q(".curseur"), { x: m.depart[0], y: m.depart[1], autoAlpha: 0 });
    // Le squelette laisse place à la liste, ligne après ligne.
    [0, 1, 2, 3].forEach((i) => {
      tl.to(q(`.sq-rang-${i}`), { autoAlpha: 0, duration: 0.25 }, 0.2 + i * 0.1).to(q(`.rang-${i}`), { autoAlpha: 1, duration: 0.3 }, 0.2 + i * 0.1);
    });
    tl.to(q(".curseur"), { autoAlpha: 1, duration: 0.25 }, LISTE_PRETE + 0.25)
      .to(q(".curseur"), { x: m.cible[0], y: m.cible[1], duration: 0.85, ease: "power3.inOut" }, LISTE_PRETE + 0.35)
      // Le clic : l'interrupteur bascule sous le curseur.
      .fromTo(q(".halo"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, LISTE_PRETE + 1.25)
      .to(q(".halo"), { autoAlpha: 0, duration: 0.35 }, LISTE_PRETE + 1.6)
      .fromTo(q(".piste"), { attr: { fill: "#D3D3DC" } }, { attr: { fill: BLEU }, duration: 0.25 }, LISTE_PRETE + 1.28)
      .fromTo(q(".bouton"), { attr: { cx: m.inter.off } }, { attr: { cx: m.inter.on }, duration: 0.25, ease: "power2.out" }, LISTE_PRETE + 1.28)
      // La liste laisse place aux trois outils en squelette.
      .to(q(".liste"), { autoAlpha: 0, duration: 0.35 }, LISTE_PRETE + 2.05)
      .to(q(".outils"), { autoAlpha: 1, duration: 0.35 }, LISTE_PRETE + 2.1);
    [0, 1, 2].forEach((i) => {
      const t = LISTE_PRETE + 2.6 + i * 1.05;
      tl.to(q(`.sq-logo-${i}`), { autoAlpha: 0, duration: 0.25 }, t)
        .to(q(`.logo-${i}`), { autoAlpha: 1, duration: 0.25 }, t)
        .fromTo(q(`.tour-${i}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, t)
        .fromTo(q(`.tour-${i} path`), { rotation: 0, transformOrigin: "50% 50%" }, { rotation: 360, duration: 0.95, ease: "power1.inOut" }, t)
        .to(q(`.sq-texte-${i}, .tour-${i}`), { autoAlpha: 0, duration: 0.2 }, t + 0.8)
        .to(q(`.texte-${i}`), { autoAlpha: 1, duration: 0.3 }, t + 0.85)
        .fromTo(q(`.coche-${i}`), { scale: 0.5, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, t + 0.85);
      if (i < 2) tl.to(q(`.lien-${i}`), { autoAlpha: 1, duration: 0.2 }, t + 1);
    });
  };
  // Les trois outils redeviennent des blocs gris, puis la liste suivante, en squelette, prend leur place.
  const vider = (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, t: number) => {
    tl.set(q("[class^=rang-], .curseur"), { autoAlpha: 0 }, t)
      .set(q("[class^=sq-rang]"), { autoAlpha: 1 }, t)
      .to(q("[class^=logo-], [class^=texte-], [class^=coche-], [class^=lien-]"), { autoAlpha: 0, duration: 0.25 }, t)
      .to(q("[class^=sq-logo], [class^=sq-texte]"), { autoAlpha: 1, duration: 0.25 }, t)
      .to(q(".outils"), { autoAlpha: 0, duration: 0.3 }, t + 0.45)
      .to(q(".liste"), { autoAlpha: 1, duration: 0.3 }, t + 0.45);
  };
  const { carte, exemple, enPause, basculer } = useScene(raconter, vider, { immobile, retenue, exemples: EXEMPLES.length });
  const { liste, outils } = EXEMPLES[exemple];

  return (
    <div ref={carte} className="relative">
      <svg viewBox={`0 0 ${m.L} ${m.H}`} className="block w-full" aria-hidden="true">
        <defs><Lueur id={lueur} largeur={m.L} /></defs>
        <g className="outils">
          {[0, 1].map((i) => {
            const d = tel ? `M41 ${114 + i * 110}v16` : `M${236 + i * 262} 168h26`;
            return (
              <g key={i} strokeWidth={tel ? 2.4 : 2.6}>
                <path d={d} stroke="#D3D3DC" />
                <path className={`lien-${i}`} d={d} stroke={BLEU} />
              </g>
            );
          })}
          {outils.map((etape, i) => <Outil key={i} etape={etape} i={i} tel={tel} lueur={lueur} />)}
        </g>
        {!immobile && (
          <g className="liste">
            <Carte l={m.L} h={m.H} />
            <Squelette className="sq-rang-0 opacity-0" lueur={lueur} blocs={[[m.titre[0], m.titre[1] - 16, m.titre[2] * 8.4, 17, 8.5]]} />
            <g className="rang-0"><Texte x={m.titre[0]} y={m.titre[1]} t="Vos automatisations" corps={m.titre[2]} graisse={600} /></g>
            {liste.map(({ logos, nom }, i) => {
              const y = m.y0 + i * m.pas;
              const { inter } = m;
              return (
                <g key={i}>
                  <Squelette
                    className={`sq-rang-${i + 1} opacity-0`}
                    lueur={lueur}
                    blocs={[
                      [m.logoX - m.r + 2, y - m.r + 2, (BLOCS[i][0] - 1) * m.logoPas + 2 * m.r - 4, 2 * m.r - 4, m.r - 2],
                      [m.nomX, y - 7, BLOCS[i][1] * m.corps, 14, 7],
                      [inter.x, y - inter.h / 2, inter.l, inter.h, inter.h / 2],
                    ]}
                  />
                  <g className={`rang-${i + 1}`}>
                    {logos.map((logo, j) => (
                      <g key={logo}>
                        <circle cx={m.logoX + j * m.logoPas} cy={y} r={m.r} fill="#fff" />
                        <circle cx={m.logoX + j * m.logoPas} cy={y} r={m.r - 2.2} fill="#EFEFF3" />
                        <Logo nom={logo} cx={m.logoX + j * m.logoPas} cy={y} taille={m.logo} />
                      </g>
                    ))}
                    <Texte x={m.nomX} y={y + m.corps * 0.35} t={nom} corps={m.corps} graisse={500} />
                    {i === 0 && (
                      <rect className="halo" x={inter.halo[0]} y={inter.halo[1]} width={inter.halo[2]} height={inter.halo[3]} rx={inter.halo[3] / 2} fill="#D6E2FF" />
                    )}
                    <rect className={i === 0 ? "piste" : undefined} x={inter.x} y={y - inter.h / 2} width={inter.l} height={inter.h} rx={inter.h / 2} fill={BLEU} />
                    <circle className={i === 0 ? "bouton" : undefined} cx={inter.on} cy={y} r={inter.r} fill="#fff" />
                  </g>
                </g>
              );
            })}
            <Curseur echelle={m.curseur} />
          </g>
        )}
      </svg>
      {!immobile && <Pause nom="Automatisation" enPause={enPause} basculer={basculer} />}
    </div>
  );
}
