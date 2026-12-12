import type { Result } from "./api";
const POS: Record<string, [number, number]> = { ops: [70, 100], frac: [230, 45], dec: [230, 155], prop: [400, 100], eq: [400, 25] };
const color = (s: string) => (s === "acquise" ? "#15803d" : s === "à renforcer" ? "#c2410c" : "#64748b");

export default function Graph({ r }: { r: Result }) {
  return (
    <svg viewBox="0 0 470 190" className="w-full" role="img" aria-label="Graphe des compétences et prérequis">
      {Object.entries(r.skills).flatMap(([id, s]) => s.prereqs.map((p) => (
        <line key={p + id} x1={POS[p][0]} y1={POS[p][1]} x2={POS[id][0]} y2={POS[id][1]} stroke="#94a3b8" strokeWidth="2" />
      )))}
      {Object.entries(r.skills).map(([id, s]) => (
        <g key={id} transform={`translate(${POS[id][0]},${POS[id][1]})`}>
          <rect x="-65" y="-20" width="130" height="40" rx="10" fill={color(s.status)} stroke={r.roots.includes(id) ? "#7c3aed" : "none"} strokeWidth="4" />
          <text textAnchor="middle" fill="white" fontSize="10">
            <tspan x="0" dy="-2">{s.label}</tspan>
            <tspan x="0" dy="13">{s.mastery === null ? "?" : Math.round(s.mastery * 100) + " %"}</tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}
