import { GRIS, Texte } from "./dessin";
import { COLONNES, ORDI, POSTITS, TEL } from "./suiviDevis";

export function Postits({ tel }: { tel: boolean }) {
  const m = tel ? TEL : ORDI;
  const [cx, cy] = [m.x[1], m.y + m.pas];
  return (
    <>
      <g className="colonnes opacity-0">
        {COLONNES.map((c, j) => <Texte key={c.nom} x={m.x[j] + 2} y={m.tete} t={c.nom} corps={m.corpsTete} graisse={600} fill={GRIS} />)}
      </g>
      <rect className="trou opacity-0" x={cx + 0.8} y={cy + 0.8} width={m.l - 1.6} height={m.h - 1.6} rx="17.2" fill="none" stroke="#D5D5DD" strokeWidth="1.6" strokeDasharray="5 5" />
      {POSTITS.map((p, i) => {
        const [, , l, h] = tel ? p.tel : p.ordi;
        const k = m.coin;
        return (
          <g key={p.nom} className={`papier-${i} opacity-0`}>
            <rect className={`feuille-${i}`} width={l} height={h} fill={p.papier} />
            <g className={`pli-${i}`}>
              <path d={`M${l + 0.5} ${h - k}v${k + 0.5}h${-k - 0.5}z`} fill="#fff" />
              <path d={`M${l} ${h - k}h${-k}v${k}z`} fillOpacity=".12" />
            </g>
            <g className={`ecrit-${i}`}>
              {p.ecrit.map((t, j) => <Texte key={j} x={12} y={14 + m.corps + j * m.interligne} t={t} corps={m.corps} graisse={j ? 400 : 600} />)}
            </g>
            <g className={`devis-${i} opacity-0`} fill={COLONNES[p.place[0]].teinte.encre}>
              <text x={m.nom[0]} y={m.nom[1]} fontSize={m.nom[2]} fontWeight={600}>{p.nom}</text>
              <text x={m.montant[0]} y={m.montant[1]} fontSize={m.montant[2]}>{p.montant}</text>
            </g>
          </g>
        );
      })}
    </>
  );
}
