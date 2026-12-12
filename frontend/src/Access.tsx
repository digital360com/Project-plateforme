import { useEffect, useState } from "react";

const defaults = { size: 100, spaced: false, readable: false, contrast: false, autoRead: false, simple: false };
export type Settings = typeof defaults;

export function useAccess() {
  const [a, set] = useState<Settings>(() => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem("access") || "{}") }; } catch { return defaults; }
  });
  useEffect(() => {
    try { localStorage.setItem("access", JSON.stringify(a)); localStorage.setItem("autoRead", a.autoRead ? "1" : "0"); } catch { /* stockage refusé */ }
    document.documentElement.classList.toggle("simple", a.simple);
  }, [a]);
  return [a, set] as const;
}

const options = [["spaced", "Espacement augmenté"], ["readable", "Police plus lisible"], ["contrast", "Contraste renforcé"], ["autoRead", "Lire les questions automatiquement"], ["simple", "Affichage simplifié (sans décorations)"]] as const;

export default function Access({ a, set }: { a: Settings; set: (s: Settings) => void }) {
  return (
    <section className="space-y-2 rounded-2xl bg-white p-5 shadow">
      <h2 className="text-xl font-bold">Mes adaptations</h2>
      <p>Choisis ce qui t'aide. Aucun diagnostic n'est demandé.</p>
      <label className="block">Taille du texte : {a.size} %
        <input type="range" className="block w-full" min="90" max="150" step="10" value={a.size} onChange={(e) => set({ ...a, size: +e.target.value })} />
      </label>
      {options.map(([k, label]) => (
        <label key={k} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={a[k]} onChange={(e) => set({ ...a, [k]: e.target.checked })} />{label}</label>
      ))}
      <button className="rounded-xl bg-blue-600 px-4 text-white" onClick={() => set(defaults)}>Réinitialiser</button>
    </section>
  );
}
