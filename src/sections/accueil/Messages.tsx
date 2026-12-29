import { GRIS, Logo, Texte } from "./dessin";
import { JOURS, MESSAGES, ORDI, TEL } from "./rendezVous";

export function Messages({ tel }: { tel: boolean }) {
  const m = tel ? TEL : ORDI;
  const [gauche, r] = m.rond;
  const milieu = m.nonLus - gauche;
  return (
    <>
      <g className="boite opacity-0">
        <Logo nom="whatsapp" cx={m.logo[0]} cy={m.logo[1]} taille={m.logo[2]} />
        <Texte x={m.titre[0]} y={m.titre[1]} t="Messages" corps={m.titre[2]} graisse={500} />
        <rect x="0" y={m.trait} width="100%" height="1" fill="#DFDFE6" />
      </g>
      <g className="jours opacity-0">
        {JOURS.map((j, i) => (
          <g key={j} className={`jour-${i}`}>
            <Texte x={m.jour[0]} y={m.case[0] + i * m.case[1] + 5.2} t={j} corps={m.jour[1]} graisse={600} fill={GRIS} />
          </g>
        ))}
      </g>
      {MESSAGES.map((c, i) => (
        <g key={c.nom} className={`arrivee-${i} opacity-0`}>
          <g className={`message-${i}`}>
            <rect className={`fond-${i}`} y={-r} width={2 * r} height={2 * r} rx={r} fill={c.fond} />
            <g className="part">
              <Texte x={r} y={5.2} t={c.nom[0]} corps={14.5} graisse={600} ancre="middle" />
              <Texte x={m.ecrit[0] - gauche} y={m.ecrit[1]} t={c.ecrit} corps={m.ecrit[2]} fill={GRIS} />
              <circle cx={milieu} cy="0" r="11" fill="#0E8A45" />
              <Texte x={milieu} y={4.6} t={String(c.nonLus)} corps={12.5} graisse={600} fill="#fff" ancre="middle" />
            </g>
            <text className={`nom-${i}`} fontSize={m.nom[2]} fontWeight={600} fill="#111114">{c.nom}</text>
            <text className={`heure-${i} opacity-0`} x={m.barre[1] - 14} y={5.2} fontSize={m.ecrit[2]} fill={c.encre} textAnchor="end">{c.heure}</text>
          </g>
        </g>
      ))}
    </>
  );
}
