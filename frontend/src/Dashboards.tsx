import { useEffect, useState } from "react";
import { api, type Skill } from "./api";

const card = "rounded-2xl bg-white p-5 shadow";
type Profile = { skills: Record<string, Skill & { initial: number | null }>; path: string[]; progress: number; exercises: number; diagnostic: { score: number; total: number } | null; activities: { skill: string; level: number; correct: boolean }[] };
type ClassData = { classe: string; students: (Profile & { id: string; name: string })[]; gaps: Record<string, { label: string; students: string[] }>; groups: Record<string, string[]> };

function Bars({ p }: { p: Profile }) {
  return <>{Object.entries(p.skills).map(([id, s]) => (
    <div key={id}>
      <p>{s.label} : {s.mastery === null ? "non évaluée" : `${Math.round(s.mastery * 100)} %, ${s.status}`}{s.initial !== null && s.initial !== s.mastery && ` (au diagnostic : ${Math.round(s.initial * 100)} %)`}</p>
      <div className="h-3 rounded bg-slate-200"><div className={`h-3 rounded ${s.status === "acquise" ? "bg-green-600" : "bg-orange-500"}`} style={{ width: `${(s.mastery ?? 0) * 100}%` }} /></div>
    </div>
  ))}</>;
}

export function Student({ start }: { start: () => void }) {
  const [p, setP] = useState<Profile>();
  const [error, setError] = useState("");
  useEffect(() => { api<Profile>("/me").then(setP).catch((e) => setError(e.message)); }, []);
  if (error) return <p role="alert" className={card}>{error}</p>;
  if (!p) return <p>Chargement…</p>;
  if (!p.diagnostic) return <section className={card}><p>Aucun diagnostic pour l'instant.</p><button className="rounded-xl bg-blue-600 px-5 text-white" onClick={start}>Passer le diagnostic</button></section>;
  const badges = ["Premier diagnostic", ...(p.exercises >= 3 ? ["3 exercices réalisés"] : []), ...(Object.values(p.skills).some((s) => s.initial !== null && s.mastery! > s.initial) ? ["En progrès"] : [])];
  return (
    <div className="space-y-4">
      <section className={card + " space-y-3"}>
        <h2 className="text-xl font-bold">Ma progression : {p.progress} %</h2>
        <p>Dernier diagnostic : {p.diagnostic.score} / {p.diagnostic.total}. Objectif de la semaine : {Math.min(p.exercises, 5)} / 5 exercices.</p>
        <Bars p={p} />
        <p>Badges : {badges.join(" · ")}</p>
      </section>
      <section className={card}>
        <h3 className="font-bold">Recommandation</h3>
        <p>{p.path.length ? `Reprends d'abord : ${p.skills[p.path[0]].label}. Ouvre l'onglet Diagnostic pour ton parcours.` : "Aucune lacune confirmée à travailler."}</p>
        <h3 className="mt-3 font-bold">Activités récentes</h3>
        {p.activities.length ? p.activities.map((a, i) => <p key={i}>{a.skill}, niveau {a.level} : {a.correct ? "réussi" : "à retravailler"}</p>) : <p>Aucune activité.</p>}
      </section>
    </div>
  );
}

export function Teacher() {
  const [d, setD] = useState<ClassData>();
  const [error, setError] = useState("");
  const load = () => api<ClassData>("/class").then(setD).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  if (error) return <p role="alert" className={card}>{error}</p>;
  if (!d) return <p>Chargement…</p>;
  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="text-xl font-bold">Lacunes collectives, {d.classe}</h2>
        {Object.keys(d.gaps).length === 0 && <p>Aucune lacune détectée.</p>}
        {Object.entries(d.gaps).map(([id, g]) => (
          <div key={id} className="mt-3 border-t pt-3">
            <p><b>{g.label}</b> : {g.students.length} élève(s)</p>
            <p>Recommandation : manipulation visuelle, exemple résolu puis exercices progressifs.</p>
            <button className="rounded-xl bg-blue-600 px-4 text-white" onClick={() => api(`/groups/${id}`, {}).then(load).catch((e) => setError(e.message))}>Créer le groupe de remédiation</button>
            {d.groups[id] && <p className="text-green-700">Groupe enregistré : {d.groups[id].join(", ")}</p>}
          </div>
        ))}
      </section>
      {d.students.map((s) => (
        <details key={s.id} className={card}>
          <summary className="font-bold">{s.name} : {s.diagnostic ? `${s.progress} %` : "diagnostic non passé"}</summary>
          <Bars p={s} />
        </details>
      ))}
    </div>
  );
}
