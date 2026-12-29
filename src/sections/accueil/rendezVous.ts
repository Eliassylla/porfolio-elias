import gsap from "gsap";
import { BLEU } from "./dessin";
import { entrer, HAUTEUR, sortir } from "./passage";

interface Message {
  nom: string;
  ecrit: string;
  nonLus: number;
  /** Sa place dans la semaine, lundi en premier. */
  jour: number;
  heure: string;
  encre: string;
  fond: string;
}
export const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven"];
export const MESSAGES: Message[] = [
  { nom: "Dupont", ecrit: "Mardi matin, possible ?", nonLus: 1, jour: 1, heure: "10 h", encre: "#1D4FD7", fond: "#E4ECFF" },
  { nom: "Martin", ecrit: "Je peux venir jeudi ?", nonLus: 3, jour: 3, heure: "14 h", encre: "#9A5200", fond: "#FFEFD6" },
  { nom: "Leroy", ecrit: "Finalement plutôt lundi", nonLus: 2, jour: 0, heure: "9 h", encre: "#9B1C7A", fond: "#FDE7F8" },
  { nom: "Bernard", ecrit: "Vendredi 9 h, ça va ?", nonLus: 1, jour: 4, heure: "9 h", encre: "#0B7A3B", fond: "#E3F6EA" },
  { nom: "Petit", ecrit: "Vous m'avez oublié ??", nonLus: 4, jour: 2, heure: "11 h", encre: "#55555F", fond: "#EFEFF3" },
];
/** Celui qui n'a pas encore d'heure : le dernier clic la lui donne. */
const OUBLIE = MESSAGES.length - 1;

/** `rang` : première conversation, écart ; `case` : premier jour, écart ; `barre` : gauche, largeur, hauteur. */
export const TEL = { logo: [32, 23, 18], titre: [50, 28.5, 15.5], trait: 44, rang: [80, 59], rond: [22, 17], nom: [68, -4, 16], ecrit: [68, 16, 14.5], nonLus: 317, case: [110, 52], barre: [66, 262, 40], jour: [22, 15], curseur: 190 };
export const ORDI = { logo: [50, 22, 19], titre: [68, 28, 16.5], trait: 43, rang: [75, 55], rond: [40, 18], nom: [92, -4, 17], ecrit: [92, 17, 15.5], nonLus: 708, case: [104, 48], barre: [104, 616, 38], jour: [40, 16.5], curseur: 420 };

const INDICES = MESSAGES.map((_, i) => i);

/** Les messages arrivent en désordre ; chacun devient un rendez-vous, puis rejoint son jour. Le curseur place l'oublié. */
export function raconterMessages(tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, tel: boolean) {
  const m = tel ? TEL : ORDI;
  const [gauche, largeur, hauteur] = m.barre;
  const y = (i: number) => m.rang[0] + i * m.rang[1];
  const yJour = (i: number) => m.case[0] + MESSAGES[i].jour * m.case[1];
  gsap.set(q("[class^=sq-], .tete, .jours, .curseur, [class^=heure-]"), { autoAlpha: 0 });
  gsap.set(q(".boite, [class^=arrivee-]"), { autoAlpha: 1 });
  INDICES.forEach((i) => {
    gsap.set(q(`.message-${i}`), { x: m.rond[0], y: y(i) });
    gsap.set(q(`.nom-${i}`), { x: m.nom[0] - m.rond[0], y: m.nom[1] });
  });
  entrer(tl, [".boite", ...INDICES.map((i) => `.arrivee-${i}`)].map((c) => q(c)), HAUTEUR, 0);

  // Le rond de chacun s'étire en rendez-vous.
  const t = 2.7;
  tl.to(q(".boite"), { autoAlpha: 0, duration: 0.25 }, t);
  INDICES.forEach((i) => {
    const d = t + i * 0.1;
    tl.to(q(`.message-${i} .part`), { autoAlpha: 0, duration: 0.2 }, d)
      .to(q(`.message-${i}`), { x: gauche, duration: 0.5, ease: "power3.inOut" }, d + 0.1)
      .to(q(`.fond-${i}`), { attr: { y: -hauteur / 2, width: largeur, height: hauteur, rx: 13 }, duration: 0.5, ease: "power3.inOut" }, d + 0.1)
      .to(q(`.nom-${i}`), { x: 14, y: 5.2, fill: MESSAGES[i].encre, duration: 0.5, ease: "power3.inOut" }, d + 0.1);
  });
  // La semaine se range.
  const r = t + 1.15;
  tl.to(q(".tete, .jours"), { autoAlpha: 1, duration: 0.35 }, r + 0.3);
  INDICES.forEach((i) => {
    const d = r + MESSAGES[i].jour * 0.06;
    tl.to(q(`.message-${i}`), { y: yJour(i), duration: 0.75, ease: "power3.inOut" }, d);
    if (i !== OUBLIE) tl.to(q(`.heure-${i}`), { autoAlpha: 1, duration: 0.25 }, d + 0.6);
  });
  // On s'en sert tout de suite : un clic donne son heure à celui qu'on oubliait.
  const u = r + 1.3, fy = yJour(OUBLIE) + 5;
  tl.set(q(".curseur"), { x: m.curseur + 60, y: fy + 92, scale: 1 }, u)
    .to(q(".curseur"), { autoAlpha: 1, duration: 0.2 }, u + 0.05)
    .to(q(".curseur"), { x: m.curseur, y: fy, duration: 0.6, ease: "power3.inOut" }, u + 0.1)
    .to(q(".curseur"), { scale: 0.86, duration: 0.1, repeat: 1, yoyo: true, transformOrigin: "0 0" }, u + 0.8)
    .to(q(`.fond-${OUBLIE}`), { fill: BLEU, duration: 0.2 }, u + 0.9)
    .to(q(`.nom-${OUBLIE}, .heure-${OUBLIE}`), { fill: "#fff", duration: 0.2 }, u + 0.9)
    .to(q(`.heure-${OUBLIE}`), { autoAlpha: 1, duration: 0.2 }, u + 0.9);
}

export function viderMessages(tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, t: number) {
  tl.to(q(".curseur"), { autoAlpha: 0, duration: 0.25 }, t);
  const jours = JOURS.map((_, j) => `.jour-${j}, .arrivee-${MESSAGES.findIndex((x) => x.jour === j)}`);
  sortir(tl, [".tete", ...jours].map((c) => q(c)), HAUTEUR, t);
}
