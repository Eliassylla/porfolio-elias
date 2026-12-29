import { useId } from "react";
import gsap from "gsap";
import { BLEU, Carte, Coche, Curseur, GRIS, Icone, Logo, Lueur, Squelette, Texte } from "./dessin";
import type { LOGOS } from "./traces";
import { Pause } from "./Pause";
import { entrer, HAUTEUR, sortir } from "./passage";
import { useScene } from "./useScene";

type NomLogo = keyof typeof LOGOS;
type Etape = { logo: NomLogo; fait: string; detail: string };

/** La liste ne change pas : le curseur l'active ligne après ligne, et chaque ligne se déplie à son tour. */
const EXEMPLES: { nom: string; etapes: Etape[] }[] = [
  {
    nom: "Relancer les factures",
    etapes: [
      { logo: "sheets", fait: "Retards trouvés", detail: "3 factures" },
      { logo: "gmail", fait: "Relances envoyées", detail: "3 mails" },
      { logo: "slack", fait: "Équipe prévenue", detail: "1 message" },
    ],
  },
  {
    nom: "Accueillir un client",
    etapes: [
      { logo: "notion", fait: "Fiche créée", detail: "1 client" },
      { logo: "drive", fait: "Dossier prêt", detail: "4 fichiers" },
      { logo: "gmail", fait: "Bienvenue envoyée", detail: "1 mail" },
    ],
  },
  {
    nom: "Envoyer les reçus",
    etapes: [
      { logo: "stripe", fait: "Paiement reçu", detail: "850 €" },
      { logo: "sheets", fait: "Suivi à jour", detail: "1 ligne" },
      { logo: "whatsapp", fait: "Reçu envoyé", detail: "1 message" },
    ],
  },
];
/** Longueur du nom de chaque ligne en squelette. */
const NOMS = [10, 9, 7.5];

/** Avant, la carte attend en squelette ; à cet instant, la liste est lisible. */
const LISTE_PRETE = 0.6;

/** `grappe` : les logos dans leur ligne. `etapes` : où ils vont quand la ligne se déplie. */
const TEL = {
  L: 350, H: 362, titre: [22, 54, 19.5], y0: 122, pas: 82, nomX: 112, corps: 16,
  grappe: { x: 38, pas: 24, r: 17, logo: 13.5 }, rond: 22, logo: 22,
  etapes: [[43, 122], [43, 204], [43, 286]],
  inter: { x: 284, l: 44, h: 26, off: 297, on: 315, r: 10.5, halo: [279, -18, 54, 36] }, coche: [317, 11.5], depart: [236, 300], cible: [312, 2], curseur: 0.68,
};
const ORDI = {
  L: 760, H: 336, titre: [40, 60, 23], y0: 128, pas: 74, nomX: 176, corps: 18,
  grappe: { x: 63, pas: 32, r: 23.5, logo: 19 }, rond: 35.5, logo: 33,
  etapes: [[150, 150], [380, 150], [610, 150]],
  inter: { x: 666, l: 52, h: 32, off: 682, on: 702, r: 13, halo: [660, -22, 64, 44] }, coche: [704, 13], depart: [570, 270], cible: [696, 6], curseur: 0.8,
};

function Rond({ r, nom, taille, dessin }: { r: number; nom: NomLogo; taille: number; dessin?: string }) {
  return (
    <>
      <circle r={r} fill="#fff" />
      <circle r={r - 2} fill="#EFEFF3" />
      <g className={dessin}><Logo nom={nom} cx={0} cy={0} taille={taille} /></g>
    </>
  );
}

/** Une étape sous son logo (ordinateur) ou à sa droite (téléphone) : le squelette, puis ce qui a été fait. */
function Faite({ etape: { fait, detail }, i, x, y, tel, lueur }: { etape: Etape; i: number; x: number; y: number; tel: boolean; lueur: string }) {
  if (tel) {
    return (
      <>
        <Squelette className={`sq-texte-${i} opacity-0`} lueur={lueur} blocs={[[80, y - 18, 150, 14, 7], [80, y + 6, 88, 12, 6]]} />
        <g className={`texte-${i}`}>
          <Texte x={80} y={y - 3} t={fait} corps={17} graisse={600} />
          <Texte x={80} y={y + 18.5} t={detail} corps={14.5} fill={GRIS} />
        </g>
        <g className={`tour-${i} opacity-0`}><Icone nom="tour" cx={317} cy={y} taille={23} fill={BLEU} /></g>
        <g className={`coche-${i}`}><Coche cx={317} cy={y} r={11.5} /></g>
      </>
    );
  }
  return (
    <>
      <Squelette className={`sq-texte-${i} opacity-0`} lueur={lueur} blocs={[[x - 78, 202, 156, 16, 8], [x - 46, 229, 92, 13, 6.5]]} />
      <g className={`texte-${i}`}>
        <Texte x={x} y={216} t={fait} corps={18.5} graisse={600} ancre="middle" />
        <Texte x={x} y={241} t={detail} corps={16} fill={GRIS} ancre="middle" />
      </g>
      <g className={`tour-${i} opacity-0`}><Icone nom="tour" cx={x} cy={277} taille={26} fill={BLEU} /></g>
      <g className={`coche-${i}`}><Coche cx={x} cy={277} r={13} /></g>
    </>
  );
}

export function Automatisation({ tel, immobile, retenue }: { tel: boolean; immobile: boolean; retenue: boolean }) {
  const id = useId().replace(/:/g, "");
  const lueur = `${id}l`;
  const m = tel ? TEL : ORDI;
  const { grappe, inter } = m;
  const yLigne = (i: number) => m.y0 + i * m.pas;
  const dernier = EXEMPLES.length - 1;

  const { carte, exemple, enPause, basculer } = useScene(
    (tl, q, { premiere }) => {
      const y = yLigne(exemple);
      const base = exemple === 0 ? LISTE_PRETE : 0;
      gsap.set(q(".etapes, .nom-actif, .fait, .halo"), { autoAlpha: 0 });
      gsap.set(q("[class^=texte-], [class^=coche-], [class^=tour-]"), { autoAlpha: 0 });
      gsap.set(q("[class^=sq-texte]"), { autoAlpha: 1 });
      gsap.set(q(".traits"), { autoAlpha: 0 });
      gsap.set(q("[class^=lien-]"), { attr: { "stroke-dashoffset": 1 } });
      gsap.set(q(".curseur"), { x: exemple === 0 ? m.depart[0] : m.cible[0], y: exemple === 0 ? m.depart[1] : yLigne(exemple - 1) + m.cible[1], autoAlpha: 0 });
      gsap.set(q(".nom-actif"), { x: m.nomX, y: y + m.corps * 0.35 });
      gsap.set(q(".nom-taille"), { scale: m.corps / m.titre[2], svgOrigin: "0 0" });
      [0, 1, 2].forEach((j) => {
        gsap.set(q(`.logo-${j}`), { x: grappe.x + j * grappe.pas, y, scale: grappe.r / m.rond, transformOrigin: "50% 50%" });
        gsap.set(q(`.dessin-${j}`), { scale: (grappe.logo / m.logo) * (m.rond / grappe.r), transformOrigin: "50% 50%" });
      });
      if (premiere) {
        // Le squelette laisse place à la liste, ligne après ligne.
        gsap.set(q("[class^=rang-], .logos"), { autoAlpha: 0 });
        gsap.set(q("[class^=sq-rang]"), { autoAlpha: 1 });
        [0, 1, 2, 3].forEach((i) => {
          tl.to(q(`.sq-rang-${i}`), { autoAlpha: 0, duration: 0.25 }, 0.2 + i * 0.1)
            .to(q(i === 1 ? ".rang-1, .logos" : `.rang-${i}`), { autoAlpha: 1, duration: 0.3 }, 0.2 + i * 0.1);
        });
      } else if (exemple === 0) {
        entrer(tl, [".rang-0", ".rang-1, .logos", ".rang-2", ".rang-3"].map((c) => q(c)), HAUTEUR, 0);
      }
      tl.to(q(".curseur"), { autoAlpha: 1, duration: 0.25 }, base + 0.2)
        .to(q(".curseur"), { x: m.cible[0], y: y + m.cible[1], duration: 0.8, ease: "power3.inOut" }, base + 0.3)
        // Le clic : l'interrupteur bascule sous le curseur.
        .to(q(".halo"), { autoAlpha: 1, duration: 0.15 }, base + 1.15)
        .to(q(".halo"), { autoAlpha: 0, duration: 0.35 }, base + 1.45)
        .fromTo(q(".piste"), { attr: { fill: "#D3D3DC" } }, { attr: { fill: BLEU }, duration: 0.25 }, base + 1.18)
        .fromTo(q(".bouton"), { attr: { cx: inter.off } }, { attr: { cx: inter.on }, duration: 0.25, ease: "power2.out" }, base + 1.18)
        .to(q(".curseur"), { autoAlpha: 0, duration: 0.25 }, base + 1.7);
      deplier(tl, q, base + 1.75);
      [0, 1, 2].forEach((i) => {
        const t = base + 2.6 + i * 1.05;
        tl.fromTo(q(`.tour-${i}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: false }, t)
          .fromTo(q(`.tour-${i} path`), { rotation: 0, transformOrigin: "50% 50%" }, { rotation: 360, duration: 0.95, ease: "power1.inOut" }, t)
          .to(q(`.sq-texte-${i}, .tour-${i}`), { autoAlpha: 0, duration: 0.2 }, t + 0.8)
          .to(q(`.texte-${i}`), { autoAlpha: 1, duration: 0.3 }, t + 0.85)
          .fromTo(q(`.coche-${i}`), { scale: 0.5, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, t + 0.85);
        if (i < 2) tl.to(q(`.lien-${i}`), { attr: { "stroke-dashoffset": 0 }, duration: 0.35, ease: "power1.inOut" }, t + 0.9);
      });
    },
    // Les logos rentrent dans leur ligne, qui se coche ; après la dernière, la liste sort et revient, prête à recommencer.
    (tl, q, { debut: t }) => {
      const y = yLigne(exemple);
      tl.set(q(".interrupteur, .nom-rang"), { autoAlpha: 0 }, t)
        .set(q(".fait"), { autoAlpha: 1 }, t)
        .to(q("[class^=texte-], [class^=coche-], .traits"), { autoAlpha: 0, duration: 0.2 }, t)
        .to(q(".titre-liste"), { autoAlpha: 1, duration: 0.3 }, t + 0.4)
        .to(q(".nom-actif"), { x: m.nomX, y: y + m.corps * 0.35, duration: 0.6, ease: "power3.inOut" }, t + 0.1)
        .to(q(".nom-taille"), { scale: m.corps / m.titre[2], duration: 0.6, ease: "power3.inOut" }, t + 0.1)
        .to(q(".rangs"), { autoAlpha: 1, duration: 0.3 }, t + 0.5);
      [0, 1, 2].forEach((j) => {
        tl.to(q(`.logo-${j}`), { x: grappe.x + j * grappe.pas, y, scale: grappe.r / m.rond, duration: 0.6, ease: "power3.inOut" }, t + 0.1 + (2 - j) * 0.04)
          .to(q(`.dessin-${j}`), { scale: (grappe.logo / m.logo) * (m.rond / grappe.r), duration: 0.6, ease: "power3.inOut" }, t + 0.1 + (2 - j) * 0.04);
      });
      tl.set(q(".nom-actif"), { autoAlpha: 0 }, t + 0.8).set(q(".nom-rang"), { autoAlpha: 1 }, t + 0.8);
      if (exemple === dernier) {
        sortir(tl, [".rang-0", ".rang-1", ".rang-2", ".rang-3, .logos"].map((c) => q(c)), HAUTEUR, t + 1.9);
      }
    },
    { immobile, retenue, exemples: EXEMPLES.length },
  );
  const { nom, etapes } = EXEMPLES[exemple];

  // La ligne se déplie dans la même carte : son nom devient le titre, ses logos prennent chacun leur place.
  function deplier(tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, t: number) {
    tl.set(q(".nom-actif"), { autoAlpha: 1 }, t)
      .set(q(".nom-rang"), { autoAlpha: 0 }, t)
      .to(q(".rangs, .titre-liste"), { autoAlpha: 0, duration: 0.25 }, t + 0.05)
      .to(q(".nom-actif"), { x: m.titre[0], y: m.titre[1], duration: 0.65, ease: "power3.inOut" }, t + 0.1)
      .to(q(".nom-taille"), { scale: 1, duration: 0.65, ease: "power3.inOut" }, t + 0.1);
    m.etapes.forEach(([x, y], j) => {
      tl.to(q(`.logo-${j}`), { x, y, scale: 1, duration: 0.65, ease: "power3.inOut" }, t + 0.1 + (2 - j) * 0.05)
        .to(q(`.dessin-${j}`), { scale: 1, duration: 0.65, ease: "power3.inOut" }, t + 0.1 + (2 - j) * 0.05);
    });
    tl.to(q(".etapes, .traits"), { autoAlpha: 1, duration: 0.25 }, t + 0.65);
  }

  return (
    <div ref={carte} className="relative">
      <svg viewBox={`0 0 ${m.L} ${m.H}`} className="block w-full" aria-hidden="true">
        <defs>
          <Lueur id={lueur} largeur={m.L} />
          <clipPath id={`${id}c`}><rect x="1.5" y="1.5" width={m.L - 3} height={m.H - 3} rx="27" /></clipPath>
        </defs>
        <Carte l={m.L} h={m.H} />
        <g clipPath={`url(#${id}c)`}>
          <g className="traits" strokeWidth={tel ? 2.6 : 2.8}>
            {[0, 1].map((i) => {
              const [[x1, y1], [x2, y2]] = [m.etapes[i], m.etapes[i + 1]];
              const d = `M${x1} ${y1}L${x2} ${y2}`;
              return (
                <g key={i}>
                  <path d={d} stroke="#DADAE2" />
                  <path className={`lien-${i}`} d={d} stroke={BLEU} pathLength={1} strokeDasharray="1" strokeDashoffset="0" />
                </g>
              );
            })}
          </g>
          <g className="etapes">
            {etapes.map((etape, i) => <Faite key={i} etape={etape} i={i} x={m.etapes[i][0]} y={m.etapes[i][1]} tel={tel} lueur={lueur} />)}
          </g>
          {!immobile && (
            <>
              <Squelette className="sq-rang-0 opacity-0" lueur={lueur} blocs={[[m.titre[0], m.titre[1] - 16, m.titre[2] * 8.4, 17, 8.5]]} />
              {NOMS.map((l, i) => (
                <Squelette
                  key={i}
                  className={`sq-rang-${i + 1} opacity-0`}
                  lueur={lueur}
                  blocs={[
                    [grappe.x - grappe.r + 2, yLigne(i) - grappe.r + 2, 2 * grappe.pas + 2 * grappe.r - 4, 2 * grappe.r - 4, grappe.r - 2],
                    [m.nomX, yLigne(i) - 7, l * m.corps, 14, 7],
                    [inter.x, yLigne(i) - inter.h / 2, inter.l, inter.h, inter.h / 2],
                  ]}
                />
              ))}
              <g className="titre-liste">
                <g className="rang-0"><Texte x={m.titre[0]} y={m.titre[1]} t="Vos automatisations" corps={m.titre[2]} graisse={600} /></g>
              </g>
              <g className="rangs">
                {EXEMPLES.map((ligne, i) => {
                  const y = yLigne(i);
                  const active = i === exemple;
                  return (
                    <g key={i} className={`rang-${i + 1}`}>
                      {!active && ligne.etapes.map(({ logo }, j) => (
                        <g key={logo} transform={`translate(${grappe.x + j * grappe.pas} ${y})`}><Rond r={grappe.r} nom={logo} taille={grappe.logo} /></g>
                      ))}
                      <g className={active ? "nom-rang" : undefined}><Texte x={m.nomX} y={y + m.corps * 0.35} t={ligne.nom} corps={m.corps} graisse={500} /></g>
                      {i >= exemple && (
                        <g className={active ? "interrupteur" : undefined}>
                          {active && <rect className="halo" x={inter.halo[0]} y={y + inter.halo[1]} width={inter.halo[2]} height={inter.halo[3]} rx={inter.halo[3] / 2} fill="#D6E2FF" />}
                          <rect className={active ? "piste" : undefined} x={inter.x} y={y - inter.h / 2} width={inter.l} height={inter.h} rx={inter.h / 2} fill="#D3D3DC" />
                          <circle className={active ? "bouton" : undefined} cx={inter.off} cy={y} r={inter.r} fill="#fff" />
                        </g>
                      )}
                      {i <= exemple && <g className={active ? "fait" : undefined}><Coche cx={m.coche[0]} cy={y} r={m.coche[1]} /></g>}
                    </g>
                  );
                })}
              </g>
            </>
          )}
          <g className="logos">
            {etapes.map(({ logo }, j) => (
              <g key={j} className={`logo-${j}`} transform={`translate(${m.etapes[j].join(" ")})`}><Rond r={m.rond} nom={logo} taille={m.logo} dessin={`dessin-${j}`} /></g>
            ))}
          </g>
          <g className="nom-actif" transform={`translate(${m.titre[0]} ${m.titre[1]})`}><g className="nom-taille"><Texte x={0} y={0} t={nom} corps={m.titre[2]} graisse={600} /></g></g>
        </g>
        {!immobile && <Curseur echelle={m.curseur} />}
      </svg>
      {!immobile && <Pause nom="Automatisation" enPause={enPause} basculer={basculer} />}
    </div>
  );
}
