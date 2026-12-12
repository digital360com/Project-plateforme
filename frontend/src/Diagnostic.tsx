import { useEffect, useState } from "react";
import { api, type Question, type Result, type Exercise, type Check } from "./api";
import Graph from "./Graph";

const btn = "rounded-xl bg-blue-600 px-5 py-2 text-white disabled:opacity-40";
const card = "rounded-2xl bg-white p-5 shadow";
export const speak = (t: string) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "fr-FR"; speechSynthesis.speak(u); };

export default function Diagnostic() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [value, setValue] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result>();
  const [ex, setEx] = useState<Exercise>();
  const [feedback, setFeedback] = useState<Check>();
  const [done, setDone] = useState<string[]>([]);
  const [error, setError] = useState("");
  const fail = () => setError("Service indisponible : vérifiez que le backend est lancé, puis rechargez la page.");

  useEffect(() => { api<Question[]>("/questions").then(setQuestions).catch(fail); }, []);

  const open = (skill: string, level = 1) =>
    api<Exercise>(`/exercise/${skill}/${level}`).then((e) => { setEx(e); setValue(""); setFeedback(undefined); }).catch(fail);

  async function next() {
    const all = { ...answers, [questions[i].id]: value };
    setAnswers(all); setValue("");
    if (i + 1 < questions.length) return setI(i + 1);
    api<Result>("/diagnostic", { answers: all }).then(setResult).catch(fail);
  }

  async function verify() {
    if (!ex) return;
    api<Check>("/exercise/check", { skill: ex.skill, level: ex.level, answer: value }).then((c) => {
      setFeedback(c);
      if (c.completed) setDone((d) => [...d, ex.skill]);
    }).catch(fail);
  }

  const q = questions[i];
  useEffect(() => { if (q && !result && localStorage.getItem("autoRead") === "1") speak(q.text); }, [q, result]);
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Diagnostic en mathématiques</h2>
        {error && <p role="alert" className={card + " text-red-700"}>{error}</p>}
        {!error && !questions.length && <p>Chargement…</p>}

        {q && !result && (
          <section className={card + " space-y-3"}>
            <progress className="w-full" value={i} max={questions.length} />
            <p>Question {i + 1} sur {questions.length}</p>
            <h2 className="font-semibold">{q.text.split(/(?<=[.?!])\s+/).map((part) => <span key={part} className="block">{part}</span>)}</h2>
            <button className="underline" onClick={() => speak(q.text)}>Écouter la consigne</button>
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (value.trim()) next(); }}>
              {q.choices ? q.choices.map((c) => (
                <label key={c} className="flex gap-3 rounded-xl border p-3">
                  <input type="radio" name={q.id} checked={value === c} onChange={() => setValue(c)} />{c}
                </label>
              )) : <input className="w-full rounded-xl border px-3" aria-label="Ta réponse" value={value} onChange={(e) => setValue(e.target.value)} />}
              <button className={btn} disabled={!value.trim()}>Valider</button>
            </form>
          </section>
        )}

        {result && (
          <section className={card + " space-y-3"}>
            <h2 className="font-bold">Résultat : {result.score} / {result.total}</h2>
            <Graph r={result} />
            <p>{result.roots.length ? "Lacune prioritaire probable (contour violet) : " + result.roots.map((s) => result.skills[s].label).join(", ") : "Aucune lacune confirmée."}</p>
            <section className="rounded-2xl border border-blue-100 bg-blue-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-blue-950">Mon parcours personnalisé</h3>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-800">{result.estimated_minutes} min estimées</span>
              </div>
              <p className="text-sm text-blue-900">{result.completion_message}</p>
              {result.study_plan.length ? result.study_plan.map((step) => (
                <article key={step.skill} className="rounded-xl border bg-white p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <b>{step.step}. {step.title}</b>
                    <span className="text-xs rounded-full bg-violet-100 px-2 py-1 text-violet-800">{step.priority === "prioritaire" ? "Priorité" : "Consolidation"} · {step.duration_minutes} min</span>
                  </div>
                  <p className="text-sm text-slate-600">Pourquoi ? {step.reason}</p>
                  <p className="text-sm"><b>Objectif :</b> {step.objective}</p>
                  {step.prerequisites.length > 0 && <p className="text-xs text-slate-500">Prérequis : {step.prerequisites.join(", ")}</p>}
                  <ol className="list-decimal pl-5 text-sm text-slate-700">{step.activity_sequence.map((activity) => <li key={activity}>{activity}</li>)}</ol>
                  <p className="text-xs text-emerald-800"><b>Réussite attendue :</b> {step.success_criteria}</p>
                </article>
              )) : <p className="text-sm text-slate-700">Tu peux poursuivre avec des exercices d'approfondissement.</p>}
            </section>
            <ul>{Object.entries(result.skills).map(([id, s]) => (
              <li key={id}><b>{s.label}</b> : {s.status}, confiance {s.confidence}{s.errors.length > 0 && ` (${s.errors.join(", ")})`}</li>
            ))}</ul>
            <div className="flex flex-wrap gap-2">
              {result.path.map((s, n) => <button key={s} className={btn} onClick={() => open(s)}>{n + 1}. {result.skills[s].label}{done.includes(s) && " (terminé)"}</button>)}
            </div>
          </section>
        )}

        {ex && result && (
          <section className={card + " space-y-3"} aria-live="polite">
            <h2 className="font-bold">{result.skills[ex.skill].label}, niveau {ex.level}</h2>
            <p>{feedback && !feedback.correct ? ex.alternative : ex.explanation}</p>
            <p className="rounded-xl bg-violet-50 p-3">Exemple : {ex.example}</p>
            <button className="underline" onClick={() => speak(`${ex.explanation} ${ex.example} ${ex.question}`)}>Écouter</button>
            <p className="font-semibold">{ex.question}</p>
            <input className="w-full rounded-xl border px-3" aria-label="Réponse à l'exercice" value={value} onChange={(e) => setValue(e.target.value)} />
            {!feedback ? <button className={btn} disabled={!value.trim()} onClick={verify}>Vérifier</button> : (
              <>
                <p>{feedback.completed ? "Bravo, parcours terminé." : feedback.correct ? "Correct !" : "Pas encore. Voici une autre explication."}</p>
                {!feedback.completed && <button className={btn} onClick={() => open(ex.skill, feedback.next_level)}>Continuer</button>}
              </>
            )}
          </section>
        )}
    </div>
  );
}
