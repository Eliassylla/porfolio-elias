import { ICONES, LOGOS } from "./traces";

// Les pièces communes aux cartes de Services, aux coordonnées des dessins validés.

export const ENCRE = "#111114";
export const BLEU = "#1D5BFF";
export const GRIS = "#6E6E78";

interface TexteProps {
  x: number;
  y: number;
  t: string;
  corps: number;
  graisse?: 400 | 500 | 600;
  fill?: string;
  ancre?: "start" | "middle" | "end";
  className?: string;
}
export function Texte({ x, y, t, corps, graisse = 400, fill = ENCRE, ancre = "start", className }: TexteProps) {
  return (
    <text x={x} y={y} fontSize={corps} fontWeight={graisse} fill={fill} textAnchor={ancre} className={className}>
      {t}
    </text>
  );
}

export function Logo({ nom, cx, cy, taille }: { nom: keyof typeof LOGOS; cx: number; cy: number; taille: number }) {
  const { boite: [x, y, l, h], traces } = LOGOS[nom];
  const s = taille / Math.max(l, h);
  return (
    <g transform={`translate(${cx - (l * s) / 2} ${cy - (h * s) / 2}) scale(${s}) translate(${-x} ${-y})`}>
      {traces.map((trace, i) => (
        <path key={i} d={trace.d} fill={trace.fill} fillRule="evenodd" />
      ))}
    </g>
  );
}

export function Icone({ nom, cx, cy, taille, fill }: { nom: keyof typeof ICONES; cx: number; cy: number; taille: number; fill: string }) {
  return <path d={ICONES[nom]} fill={fill} transform={`translate(${cx - taille / 2} ${cy - taille / 2}) scale(${taille / 256})`} />;
}

export function Coche({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="#12A150" />
      <path
        d={`M${cx - r * 0.42} ${cy + r * 0.04}l${r * 0.29} ${r * 0.31}l${r * 0.57} ${-r * 0.62}`}
        fill="none"
        stroke="#fff"
        strokeWidth={r * 0.22}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

/** La pointe du curseur est en (x, y) ; GSAP la déplace avec x et y. */
export function Curseur({ x = 0, y = 0, echelle = 0.8 }: { x?: number; y?: number; echelle?: number }) {
  return (
    <g className="curseur" transform={`translate(${x} ${y})`}>
      <path
        transform={`scale(${echelle})`}
        d="M0 0L39 15L38 19L23 25L19 37L14 36Z"
        fill={ENCRE}
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
    </g>
  );
}

export type Bloc = [x: number, y: number, l: number, h: number, r: number];

/** Dégradé d'un squelette ; sa lueur glisse grâce à `animerLueur`. */
export function Lueur({ id, largeur }: { id: string; largeur: number }) {
  return (
    <linearGradient id={id} className="lueur" gradientUnits="userSpaceOnUse" x1={largeur * 0.36} x2={largeur * 0.84} y1="0" y2="0">
      <stop offset="0" stopColor="#DCDCE3" />
      <stop offset=".5" stopColor="#F4F4F8" />
      <stop offset="1" stopColor="#DCDCE3" />
    </linearGradient>
  );
}

export function Squelette({ blocs, lueur, className }: { blocs: Bloc[]; lueur: string; className?: string }) {
  return (
    <g className={className} fill={`url(#${lueur})`}>
      {blocs.map(([x, y, width, height, rx], i) => (
        <rect key={i} x={x} y={y} width={width} height={height} rx={rx} />
      ))}
    </g>
  );
}

export function Carte({ l, h }: { l: number; h: number }) {
  return <rect x=".75" y=".75" width={l - 1.5} height={h - 1.5} rx="28" fill="#fff" stroke="#E6E6EC" strokeWidth="1.5" />;
}
