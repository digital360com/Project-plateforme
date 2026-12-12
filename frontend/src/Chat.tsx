import { useEffect, useState } from "react";
import { api } from "./api";
import { speak } from "./Diagnostic";

type Msg = { role: "user" | "assistant"; content: string };

export default function Chat() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [ai, setAi] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { api<{ ai: boolean }>("/status").then((s) => setAi(s.ai)).catch((e) => setError(e.message)); }, []);
  const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  function dictate() {
    const r = new Recognition();
    r.lang = "fr-FR";
    r.onresult = (e: any) => setText((t) => `${t} ${e.results[0][0].transcript}`.trim());
    r.onerror = () => setError("Dictée indisponible.");
    r.start();
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const r = await api<{ reply: string }>("/chat", { message: text, history: msgs.slice(-6) });
      setMsgs([...msgs, { role: "user", content: text }, { role: "assistant", content: r.reply }]);
      setText("");
    } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }
  return (
    <section className="space-y-3 rounded-2xl bg-white p-5 shadow">
      <h2 className="text-xl font-bold text-violet-700">ScienceBot</h2>
      {ai !== undefined && <p>{ai ? "IA connectée. Ses réponses peuvent contenir des erreurs : vérifie avec ton professeur." : "Mode démonstration : réponses préparées, aucune IA connectée."}</p>}
      <div aria-live="polite" className="space-y-2">
        {msgs.map((m, i) => (
          <div key={i} className={`whitespace-pre-wrap rounded-xl p-3 ${m.role === "user" ? "bg-blue-100" : "bg-violet-50"}`}>
            {m.content}
            {m.role === "assistant" && <button className="block underline" onClick={() => speak(m.content)}>Écouter</button>}
          </div>
        ))}
        {busy && <p>ScienceBot réfléchit…</p>}
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <form onSubmit={send} className="flex flex-wrap gap-2">
        <input className="min-w-0 flex-1 rounded-xl border px-3" aria-label="Ta question" maxLength={600} value={text} onChange={(e) => setText(e.target.value)} />
        {Recognition && <button type="button" className="rounded-xl border px-4" onClick={dictate}>Dicter</button>}
        <button className="rounded-xl bg-violet-600 px-4 text-white disabled:opacity-40" disabled={busy || !text.trim()}>Envoyer</button>
      </form>
    </section>
  );
}
