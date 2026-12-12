const steps = [
  ["01", "Diagnostiquer", "Évaluer les acquis et repérer les notions à consolider."],
  ["02", "Comprendre", "Identifier les prérequis à l’origine des difficultés."],
  ["03", "Progresser", "Suivre un parcours de remédiation adapté au rythme de l’élève."]
];
const subjects = [
  ["∑", "Mathématiques", "Diagnostic et exercices adaptatifs", "bg-rose-50 text-rose-600"],
  ["⚗", "Physique-Chimie", "Expériences et laboratoires virtuels", "bg-sky-50 text-sky-700"],
  ["♧", "SVT", "Explorer le vivant et les sciences", "bg-emerald-50 text-emerald-700"],
  ["◉", "Apprentissage inclusif", "Options d’accessibilité et espace DYS", "bg-violet-50 text-violet-700"]
];
export default function Home({ start }: { start: () => void }) {
  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#17105f] via-[#2520a0] to-[#0879c9] px-6 py-12 text-white shadow-xl md:px-14 md:py-16">
        <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
        <div className="absolute bottom-0 right-24 h-44 w-44 rounded-full bg-cyan-300/10 blur-2xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_.8fr]">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[.25em] text-cyan-200">La science devient accessible à tous</p>
            <h2 className="text-4xl font-extrabold leading-tight md:text-5xl">Chaque difficulté est une nouvelle occasion de progresser.</h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-blue-100 md:text-lg">Une expérience d’apprentissage des sciences qui aide chaque élève à comprendre ses lacunes, renforcer ses acquis et avancer à son rythme.</p>
            <div className="mt-7 flex flex-wrap gap-3"><button onClick={start} className="rounded-xl bg-white px-6 py-3 font-bold text-blue-950 shadow-lg hover:bg-cyan-50">Commencer mon diagnostic →</button><a href="#matieres" className="rounded-xl border border-white/40 px-6 py-3 font-semibold text-white hover:bg-white/10">Découvrir les matières</a></div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100"><span>✓ Parcours adaptatifs</span><span>✓ Apprentissage inclusif</span><span>✓ Laboratoires virtuels</span></div>
          </div>
          <div className="mx-auto grid w-full max-w-sm grid-cols-2 gap-3">
            <div className="col-span-2 rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-cyan-100">Mon parcours scientifique</span><span className="rounded-full bg-emerald-300/20 px-3 py-1 text-xs text-emerald-100">Personnalisé</span></div><div className="mt-5 flex items-center gap-4"><div className="grid h-20 w-20 place-items-center rounded-full border-[7px] border-cyan-300 text-xl font-bold">72%</div><div><p className="font-bold">Continue à progresser !</p><p className="mt-1 text-sm text-blue-100">Une étape après l’autre.</p></div></div></div>
            <div className="rounded-2xl bg-white p-4 text-blue-950"><span className="text-2xl">∑</span><p className="mt-2 text-sm font-bold">Mathématiques</p><p className="text-xs text-slate-500">Raisonnement</p></div>
            <div className="rounded-2xl bg-cyan-300 p-4 text-blue-950"><span className="text-2xl">⚗</span><p className="mt-2 text-sm font-bold">Expérimenter</p><p className="text-xs text-blue-900/70">Laboratoires</p></div>
          </div>
        </div>
      </section>
      <section id="matieres">
        <div className="mb-5 text-center"><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-700">Explorer et apprendre</p><h2 className="mt-2 text-3xl font-extrabold text-slate-900">Découvrir les espaces d’apprentissage</h2><p className="mt-2 text-slate-500">Des ressources et des activités pour apprendre les sciences autrement.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{subjects.map(([icon, title, desc, color]) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><div className={`grid h-12 w-12 place-items-center rounded-xl text-2xl font-bold ${color}`}>{icon}</div><h3 className="mt-4 font-bold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p></article>)}</div>
      </section>
      <section className="rounded-3xl bg-white px-5 py-8 shadow-sm md:px-9"><div className="text-center"><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-700">Une méthode progressive</p><h2 className="mt-2 text-3xl font-extrabold">Comment ça fonctionne ?</h2></div><div className="mt-7 grid gap-5 md:grid-cols-3">{steps.map(([n, title, desc]) => <div key={n} className="rounded-2xl bg-slate-50 p-5"><span className="text-3xl font-black text-blue-200">{n}</span><h3 className="mt-3 font-bold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p></div>)}</div></section>
      <section className="rounded-3xl bg-blue-50 px-6 py-8 text-center"><h2 className="text-2xl font-bold text-blue-950">Prêt à découvrir ton parcours ?</h2><p className="mt-2 text-slate-600">Commence par un diagnostic et découvre les prochaines étapes.</p><button onClick={start} className="mt-5 rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800">Accéder à la plateforme</button></section>
    </div>
  );
}
