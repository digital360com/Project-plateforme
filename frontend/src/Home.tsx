const steps = [["1. Diagnostiquer", "Des questions liées à des compétences."], ["2. Localiser la lacune", "Le Knowledge Gap Detector remonte aux prérequis."], ["3. Remédier", "Un parcours dont le niveau s'adapte."], ["4. Progresser", "La maîtrise est réévaluée."]];
export default function Home({ start }: { start: () => void }) {
  return (
    <div className="space-y-4">
      <section className="rounded-3xl bg-gradient-to-br from-blue-950 to-violet-800 p-8 text-center text-white">
        <svg viewBox="0 0 120 80" className="mx-auto w-40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          {[0, 60, 120].map((a) => <ellipse key={a} cx="60" cy="40" rx="36" ry="13" transform={`rotate(${a} 60 40)`} />)}<circle cx="60" cy="40" r="5" fill="currentColor" />
        </svg>
        <h2 className="text-2xl font-bold">Et si chaque erreur devenait le point de départ d'un nouvel apprentissage ?</h2>
        <button className="mt-5 rounded-xl bg-white px-5 font-semibold text-blue-950" onClick={start}>Commencer mon diagnostic</button>
      </section>
      <div className="grid gap-3 sm:grid-cols-2">{steps.map(([t, d]) => <div key={t} className="rounded-2xl bg-white p-4 shadow"><h3 className="font-bold text-blue-700">{t}</h3><p>{d}</p></div>)}</div>
      <p className="rounded-2xl bg-white p-4 shadow">Disponible dans cette version : mathématiques, profil d’accessibilité, ScienceBot, espace enseignant et studio, trois laboratoires et un catalogue. En préparation : diagnostics de physique-chimie et de SVT.</p>
    </div>
  );
}
