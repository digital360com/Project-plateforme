import { useEffect, useState } from "react";
import { api, upload } from "./api";

type Item = { id: number; validated: boolean; niveau: string; matiere: string; chapitre: string; lecon: string; competence: string; prerequis: string; activite: string; evaluation: string };

export default function Catalog({ teacher }: { teacher: boolean }) {
  const [items, setItems] = useState<Item[]>([]);
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const fail = (e: Error) => setNote(e.message);
  const load = () => api<Item[]>("/catalog").then(setItems).catch(fail);
  useEffect(() => { load(); }, []);

  async function send(file?: File) {
    if (!file) return;
    const form = new FormData();
    form.set("file", file);
    await upload<{ imported: number }>("/catalog/import", form).then((r) => { setNote(`${r.imported} contenus importés, à valider.`); load(); }).catch(fail);
  }
  const shown = items.filter((i) => !subject || i.matiere === subject);
  return (
    <section className="space-y-3 rounded-2xl bg-white p-5 shadow">
      <h2 className="text-xl font-bold">Catalogue</h2>
      {teacher && <label className="block">Importer un CSV<input type="file" accept=".csv" className="block" onChange={(e) => { send(e.target.files?.[0]); e.target.value = ""; }} /></label>}
      <p role="status">{note}</p>
      <label className="block">Matière
        <select className="block rounded-xl border p-3" value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option value="">Toutes</option><option>Mathématiques</option><option>Physique-chimie</option><option>SVT</option>
        </select>
      </label>
      {!shown.length && <p>Aucun contenu validé.</p>}
      {shown.map((i) => (
        <details key={i.id} className="border-t pt-2">
          <summary>{i.niveau} · {i.matiere} · {i.chapitre}{!i.validated && " (à valider)"}</summary>
          <p>Leçon : {i.lecon}. Compétence : {i.competence}. Prérequis : {i.prerequis}. Activité : {i.activite}. Évaluation : {i.evaluation}.</p>
          {teacher && !i.validated && <button className="rounded-xl bg-blue-600 px-4 text-white" onClick={() => api(`/catalog/${i.id}/validate`, {}).then(load).catch(fail)}>Valider</button>}
        </details>
      ))}
    </section>
  );
}
