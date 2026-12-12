import { useState } from "react";
import { api, setToken } from "./api";
import Home from "./Home";
import Diagnostic from "./Diagnostic";
import { Student, Teacher } from "./Dashboards";
import Access, { useAccess } from "./Access";
import Chat from "./Chat";
import Labs from "./Labs";
import Catalog from "./Catalog";
import { Studio, Resources } from "./Studio";

type Me = { token: string; name: string; role: string; classe: string };
const navClass = "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition hover:bg-blue-50";
const activeClass = "bg-blue-700 text-white hover:bg-blue-700";

export default function App() {
  const [me, setMe] = useState<Me>();
  const [page, setPage] = useState("accueil");
  const [user, setUser] = useState("yassine");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [a, setA] = useAccess();

  async function login(e: React.FormEvent) {
    e.preventDefault();
    try {
      const m = await api<Me>("/login", { user, code });
      setToken(m.token); setMe(m); setError(""); setCode("");
      setPage(m.role === "enseignant" ? "classe" : "tableau");
    } catch { setError("Connexion impossible : vérifiez le code et que le serveur est lancé."); }
  }

  const tabs: [string, string, string][] = !me
    ? [["accueil", "Accueil", "⌂"], ["connexion", "Connexion", "↪"], ["acces", "Accessibilité", "◉"]]
    : me.role === "enseignant"
      ? [["classe", "Vue de ma classe", "▦"], ["studio", "Studio pédagogique", "✦"], ["labs", "Laboratoires", "⚗"], ["catalogue", "Bibliothèque", "▤"], ["acces", "Accessibilité", "◉"]]
      : [["tableau", "Mon tableau de bord", "▦"], ["diagnostic", "Mon diagnostic", "◎"], ["bot", "ScienceBot", "✦"], ["cours", "Mes ressources", "▤"], ["labs", "Laboratoires", "⚗"], ["catalogue", "Matières & chapitres", "▣"], ["acces", "Espace DYS", "◉"]];

  const pageTitle = tabs.find(([id]) => id === page)?.[1] ?? "SCIENCE BOOST";

  return (
    <main style={{ fontSize: `${a.size}%`, fontFamily: a.readable ? "Verdana, Arial, sans-serif" : undefined, lineHeight: a.spaced ? 2 : undefined, letterSpacing: a.spaced ? "0.06em" : undefined }}
      className={`min-h-screen ${a.contrast ? "high-contrast bg-white text-black" : "bg-slate-50 text-slate-900"}`}>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-3 px-4 py-3">
          <button onClick={() => setPage(me ? "tableau" : "accueil")} className="flex items-center gap-2 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-700 to-violet-700 text-xl font-black text-white">S</span>
            <span><strong className="block text-lg leading-tight tracking-tight text-blue-950">SCIENCE BOOST</strong><small className="text-xs text-slate-500">Apprendre autrement</small></span>
          </button>
          <div className="hidden items-center gap-5 text-sm font-medium text-slate-600 md:flex">
            {!me && <><button onClick={() => setPage("accueil")}>Accueil</button><button onClick={() => setPage("catalogue")}>Nos matières</button><button onClick={() => setPage("acces")}>Accessibilité</button></>}
            {me && <span className="rounded-full bg-blue-50 px-4 py-2 text-blue-800">{me.name} · {me.classe}</span>}
          </div>
          {!me ? <button onClick={() => setPage("connexion")} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800">Se connecter</button>
            : <button onClick={() => { setToken(""); setMe(undefined); setPage("accueil"); }} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600">Déconnexion</button>}
        </div>
      </header>

      {!me ? (
        <div className="mx-auto max-w-screen-xl px-4 py-7 md:py-10">
          <Home start={() => setPage("connexion")} />
          {page === "connexion" && <form onSubmit={login} className="mx-auto mt-8 max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
            <div><p className="text-sm font-semibold uppercase tracking-wider text-blue-700">Espace sécurisé de démonstration</p><h2 className="mt-1 text-2xl font-bold">Bienvenue !</h2><p className="text-sm text-slate-500">Choisissez votre profil pour accéder à la plateforme.</p></div>
            <label className="block text-sm font-medium">Profil
              <select className="mt-1 block w-full rounded-xl border border-slate-300 bg-white p-3" value={user} onChange={(e) => setUser(e.target.value)}>
                <option value="yassine">Yassine · Élève</option><option value="salma">Salma · Élève</option><option value="amine">Amine · Élève</option><option value="prof">Enseignante</option>
              </select>
            </label>
            <label className="block text-sm font-medium">Code d'accès<input type="password" className="mt-1 block w-full rounded-xl border border-slate-300 p-3" value={code} onChange={(e) => setCode(e.target.value)} /></label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button className="w-full rounded-xl bg-blue-700 p-3 font-semibold text-white hover:bg-blue-800">Accéder à mon espace</button>
          </form>}
          {page === "acces" && <div className="mt-8"><Access a={a} set={setA} /></div>}
        </div>
      ) : (
        <div className="mx-auto grid max-w-screen-2xl gap-5 px-3 py-5 md:grid-cols-[230px_minmax(0,1fr)] md:px-5">
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:sticky md:top-24">
            <p className="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-widest text-slate-400">{me.role === "enseignant" ? "Espace enseignant" : "Espace apprenant"}</p>
            <nav className="flex gap-2 overflow-x-auto md:flex-col">
              {tabs.map(([id, label, symbol]) => <button key={id} aria-current={page === id ? "page" : undefined} onClick={() => setPage(id)} className={`${navClass} shrink-0 md:shrink ${page === id ? activeClass : "text-slate-700"}`}><span className="text-lg">{symbol}</span><span>{label}</span></button>)}
            </nav>
            <div className="mt-4 hidden rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 p-3 md:block"><p className="text-xs font-bold text-blue-900">Un pas à la fois</p><p className="mt-1 text-xs leading-relaxed text-slate-600">Comprendre ses difficultés, reconstruire ses connaissances et progresser.</p></div>
          </aside>
          <section className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">SCIENCE BOOST / {me.role === "enseignant" ? "ENSEIGNANT" : "APPRENANT"}</p><h1 className="text-2xl font-bold text-slate-900">{pageTitle}</h1></div><span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">{me.classe}</span></div>
            {page === "acces" && <Access a={a} set={setA} />}
            {page === "bot" && <Chat key={me.token} />}
            {page === "studio" && <Studio />}
            {page === "cours" && <Resources />}
            {page === "labs" && <Labs />}
            {page === "catalogue" && <Catalog teacher={me.role === "enseignant"} />}
            {page === "tableau" && <Student start={() => setPage("diagnostic")} />}
            {page === "diagnostic" && me.role === "eleve" && <Diagnostic key={me.token} />}
            {page === "classe" && <Teacher />}
            {me.role === "eleve" && page === "tableau" && <div className="grid gap-3 sm:grid-cols-2"><button onClick={() => setPage("diagnostic")} className="rounded-2xl bg-blue-700 p-4 text-left text-white shadow-sm"><strong>Passer mon diagnostic</strong><span className="mt-1 block text-sm text-blue-100">Identifier les notions à renforcer</span></button><button onClick={() => setPage("labs")} className="rounded-2xl bg-violet-700 p-4 text-left text-white shadow-sm"><strong>Explorer les laboratoires</strong><span className="mt-1 block text-sm text-violet-100">Apprendre en expérimentant</span></button></div>}
          </section>
        </div>
      )}
      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-500">SCIENCE BOOST · Une plateforme de remédiation scientifique inclusive</footer>
    </main>
  );
}
