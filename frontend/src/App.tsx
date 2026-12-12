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
const btn = "rounded-xl px-4 bg-blue-600 text-white aria-pressed:bg-violet-600";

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
  const tabs = !me ? [["accueil", "Accueil"], ["connexion", "Connexion"], ["acces", "Espace DYS & accessibilité"]] : me.role === "enseignant" ? [["classe", "Ma classe"], ["studio", "Studio"], ["labs", "Laboratoires"], ["catalogue", "Catalogue"], ["acces", "Espace DYS & accessibilité"]] : [["tableau", "Tableau de bord"], ["diagnostic", "Diagnostic"], ["bot", "ScienceBot"], ["cours", "Mes ressources"], ["labs", "Laboratoires"], ["catalogue", "Catalogue"], ["acces", "Espace DYS & accessibilité"]];

  return (
    <main style={{ fontSize: `${a.size}%`, fontFamily: a.readable ? "Verdana, Arial, sans-serif" : undefined, lineHeight: a.spaced ? 2 : undefined, letterSpacing: a.spaced ? "0.06em" : undefined }}
      className={`min-h-screen p-4 ${a.contrast ? "high-contrast bg-white text-black" : "bg-slate-100 text-slate-900"}`}>
      <div className="mx-auto max-w-3xl space-y-4">
        <header className="rounded-2xl bg-blue-950 p-4 text-white">
          <h1 className="text-2xl font-bold">SCIENCE BOOST</h1>
          {me && <p>{me.name}, {me.classe}</p>}
          <nav className="mt-2 flex flex-wrap gap-2">
            {tabs.map(([id, label]) => <button key={id} className={btn} aria-pressed={page === id} onClick={() => setPage(id)}>{label}</button>)}
            {me && <button className={btn} onClick={() => { setToken(""); setMe(undefined); setPage("accueil"); }}>Déconnexion</button>}
          </nav>
        </header>
        {page === "acces" && <Access a={a} set={setA} />}
        {page === "bot" && <Chat key={me?.token} />}
        {page === "studio" && <Studio />}
        {page === "cours" && <Resources />}
        {page === "labs" && <Labs />}
        {page === "catalogue" && <Catalog teacher={me?.role === "enseignant"} />}
        {page === "accueil" && <Home start={() => setPage("connexion")} />}
        {page === "connexion" && (
          <form onSubmit={login} className="space-y-3 rounded-2xl bg-white p-5 shadow">
            <label className="block">Profil fictif
              <select className="block w-full rounded-xl border p-3" value={user} onChange={(e) => setUser(e.target.value)}>
                <option value="yassine">Yassine</option><option value="salma">Salma</option><option value="amine">Amine</option><option value="prof">Enseignante</option>
              </select>
            </label>
            <label className="block">Code<input type="password" className="block w-full rounded-xl border px-3" value={code} onChange={(e) => setCode(e.target.value)} /></label>
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <button className={btn}>Se connecter</button>
          </form>
        )}
        {page === "tableau" && <Student start={() => setPage("diagnostic")} />}
        {me?.role === "eleve" && <div hidden={page !== "diagnostic"}><Diagnostic key={me.token} /></div>}
        {page === "classe" && <Teacher />}
      </div>
    </main>
  );
}