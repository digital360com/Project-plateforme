import { useEffect, useState } from "react";

const defaults = { size: 100, spaced: false, readable: false, contrast: false, autoRead: false, simple: false };
export type Settings = typeof defaults;

export function useAccess() {
  const [a, set] = useState<Settings>(() => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem("access") || "{}") }; } catch { return defaults; }
  });

  useEffect(() => {
    const root = document.documentElement;
    try {
      localStorage.setItem("access", JSON.stringify(a));
      localStorage.setItem("autoRead", a.autoRead ? "1" : "0");
    } catch { /* stockage local indisponible : les réglages restent actifs durant la session */ }

    root.classList.toggle("simple", a.simple);
    root.classList.toggle("access-readable", a.readable);
    root.classList.toggle("access-spaced", a.spaced);
    root.classList.toggle("high-contrast", a.contrast);
  }, [a]);

  return [a, set] as const;
}

const options = [
  ["spaced", "Espacement augmenté entre les lettres et les lignes"],
  ["readable", "Police de lecture plus lisible"],
  ["contrast", "Contraste renforcé"],
  ["autoRead", "Lire les questions du diagnostic automatiquement"],
  ["simple", "Affichage simplifié (animations et décorations réduites)"]
] as const;

export default function Access({ a, set }: { a: Settings; set: (s: Settings) => void }) {
  function listen() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const message = new SpeechSynthesisUtterance("Bienvenue dans ton espace d'apprentissage inclusif. Tu peux agrandir le texte, augmenter l'espacement, choisir une police lisible et écouter les consignes. Choisis les adaptations qui te facilitent l'apprentissage.");
    message.lang = "fr-FR";
    window.speechSynthesis.speak(message);
  }

  function stopListening() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  return (
    <section className="space-y-4 rounded-2xl bg-white p-5 shadow" aria-labelledby="inclusive-title">
      <div className="rounded-xl bg-blue-50 p-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-800">SCIENCE BOOST · INCLUSION</p>
        <h2 id="inclusive-title" className="mt-1 text-2xl font-bold">Espace DYS & accessibilité</h2>
        <p className="mt-2">Personnalise la présentation des cours et des exercices. Les adaptations choisies restent actives lorsque tu changes de rubrique.</p>
        <p className="mt-2 text-sm text-slate-600">Ces aides facilitent l'accès aux contenus ; elles ne constituent pas un diagnostic médical ni un dispositif thérapeutique.</p>
      </div>

      <div className="space-y-2 rounded-xl border p-4">
        <h3 className="font-bold">1. Écouter les consignes</h3>
        <p>Écoute un exemple pour tester la lecture vocale disponible dans ton navigateur.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="min-h-11 rounded-xl bg-blue-700 px-4 py-2 font-semibold text-white" onClick={listen}>▶ Écouter un exemple</button>
          <button type="button" className="min-h-11 rounded-xl border px-4 py-2" onClick={stopListening}>■ Arrêter la lecture</button>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border p-4">
        <h3 className="font-bold">2. Adapter l'affichage</h3>
        <label className="block font-medium">Taille du texte : {a.size} %
          <input aria-label="Taille du texte" type="range" className="mt-2 block w-full" min="90" max="150" step="10" value={a.size} onChange={(e) => set({ ...a, size: Number(e.target.value) })} />
        </label>
        {options.map(([k, label]) => (
          <label key={k} className="flex min-h-11 items-center gap-3">
            <input type="checkbox" checked={a[k]} onChange={(e) => set({ ...a, [k]: e.target.checked })} />
            <span>{label}</span>
          </label>
        ))}
      </div>

      <div className="rounded-xl bg-slate-50 p-4" aria-live="polite">
        <h3 className="font-bold">3. Aperçu de lecture</h3>
        <p className="mt-2">Les sciences deviennent plus faciles à comprendre quand les informations sont présentées clairement, étape par étape.</p>
        <p className="mt-2 text-sm text-slate-600">Les préférences sont conservées sur cet appareil et appliquées aux autres rubriques.</p>
      </div>

      <button type="button" className="min-h-11 rounded-xl border border-slate-300 px-4 py-2" onClick={() => { stopListening(); set(defaults); }}>Réinitialiser les adaptations</button>
    </section>
  );
}
