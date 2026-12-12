import { useEffect, useState } from "react";
import { api, upload } from "./api";
import { speak } from "./Diagnostic";

const card = "space-y-3 rounded-2xl bg-white p-5 shadow";
const btn = "rounded-xl bg-blue-600 px-4 text-white disabled:opacity-40";

export function Studio() {
  const [file, setFile] = useState<File>();
  const [text, setText] = useState("");
  const [format, setFormat] = useState("fiche");
  const [title, setTitle] = useState("");
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function transform() {
    setBusy(true); setNote("");
    const form = new FormData();
    form.set("format", format); form.set("text", text);
    if (file) form.set("file", file);
    try {
      const r = await upload<{ mode: string; content: string }>("/studio/transform", form);
      setDraft(r.content);
      setNote(r.mode === "ia" ? "Brouillon généré par IA : à vérifier." : "Mode démonstration : extraction automatique des premières phrases, sans IA.");
    } catch (e) { setNote((e as Error).message); }
    setBusy(false);
  }
  const publish = () => api("/resources", { title, content: draft })
    .then(() => { setNote("Ressource validée et publiée pour la classe."); setDraft(""); setTitle(""); })
    .catch((e) => setNote(e.message));

  return (
    <section className={card}>
      <h2 className="text-xl font-bold">Studio de transformation</h2>
      <p>Ne déposez aucun document contenant des données personnelles.</p>
      <label className="block">Cours en PDF<input type="file" className="block" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0])} /></label>
      <label className="block">Ou coller le texte<textarea className="block w-full rounded-xl border p-3" rows={4} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <label className="block">Format
        <select className="block rounded-xl border p-3" value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="fiche">Fiche simplifiée</option><option value="carte">Carte mentale</option><option value="quiz">Quiz</option><option value="activite">Activité</option>
        </select>
      </label>
      <button className={btn} disabled={busy || (!file && !text.trim())} onClick={transform}>{busy ? "Transformation…" : "Transformer"}</button>
      <p role="status">{note}</p>
      <label className="block">Titre<input className="block w-full rounded-xl border px-3" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label className="block">Contenu à relire et corriger<textarea className="block w-full rounded-xl border p-3" rows={8} value={draft} onChange={(e) => setDraft(e.target.value)} /></label>
      <button className={btn} disabled={!title.trim() || !draft.trim()} onClick={publish}>Valider et publier</button>
    </section>
  );
}

export function Resources() {
  const [list, setList] = useState<{ id: number; title: string; content: string }[]>();
  const [error, setError] = useState("");
  useEffect(() => { api<NonNullable<typeof list>>("/resources").then(setList).catch((e) => setError(e.message)); }, []);
  if (error) return <p role="alert" className={card}>{error}</p>;
  if (!list) return <p>Chargement…</p>;
  if (!list.length) return <p className={card}>Aucune ressource validée pour le moment.</p>;
  return <>{list.map((r) => (
    <article key={r.id} className={card}>
      <h3 className="font-bold">{r.title}</h3>
      <p className="whitespace-pre-wrap">{r.content}</p>
      <button className={btn} onClick={() => speak(`${r.title}. ${r.content}`)}>Écouter</button>
      <button className="ml-2 underline" onClick={() => speechSynthesis.cancel()}>Arrêter</button>
    </article>
  ))}</>;
}
