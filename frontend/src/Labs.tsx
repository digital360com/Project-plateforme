import { useState } from "react";

const card = "space-y-3 rounded-2xl bg-white p-5 shadow";

function Slider({ label, value, set, min, max }: { label: string; value: number; set: (n: number) => void; min: number; max: number }) {
  return <label className="block">{label} : {value}<input type="range" className="block w-full" min={min} max={max} value={value} onChange={(e) => set(+e.target.value)} /></label>;
}

function Check({ question, choices, answer }: { question: string; choices: string[]; answer: string }) {
  const [picked, setPicked] = useState("");
  return (
    <fieldset>
      <legend className="font-semibold">{question}</legend>
      {choices.map((c) => <button key={c} className="m-1 rounded-xl border px-4" aria-pressed={picked === c} onClick={() => setPicked(c)}>{c}</button>)}
      <p role="status">{picked && (picked === answer ? "Correct !" : "Pas encore : manipule la simulation et réessaie.")}</p>
    </fieldset>
  );
}

function Fractions() {
  const [d, setD] = useState(4);
  const [n, setN] = useState(3);
  const num = Math.min(n, d);
  return (
    <section className={card}>
      <h3 className="font-bold">Fractions et droite numérique</h3>
      <p>Consigne : fabrique une fraction égale à un demi.</p>
      <Slider label="Nombre de parts (dénominateur)" value={d} set={setD} min={2} max={12} />
      <Slider label="Parts coloriées (numérateur)" value={num} set={setN} min={0} max={d} />
      <svg viewBox="0 0 320 80" className="w-full" role="img" aria-label={`${num} parts sur ${d}`}>
        {Array.from({ length: d }, (_, i) => <rect key={i} x={10 + (i * 300) / d} y="5" width={300 / d} height="35" fill={i < num ? "#2563eb" : "#e2e8f0"} stroke="#0f172a" />)}
        <line x1="10" x2="310" y1="60" y2="60" stroke="#0f172a" /><circle cx={10 + (300 * num) / d} cy="60" r="6" fill="#7c3aed" />
        <text x="5" y="77" fontSize="11">0</text><text x="308" y="77" fontSize="11">1</text>
      </svg>
      <p>{num}/{d} {num * 2 === d ? "est égale à 1/2." : num * 2 < d ? "est plus petite que 1/2." : "est plus grande que 1/2."}</p>
      <p>Explication : le dénominateur compte les parts égales, le numérateur les parts choisies.</p>
      <Check question="Quelle fraction est égale à 1/2 ?" choices={["2/3", "4/8", "3/4"]} answer="4/8" />
    </section>
  );
}

function Circuit() {
  const [u, setU] = useState(6);
  const [r, setR] = useState(20);
  const [closed, setClosed] = useState(false);
  const i = closed ? u / r : 0;
  return (
    <section className={card}>
      <h3 className="font-bold">Circuit électrique et loi d'Ohm</h3>
      <p>Consigne : ferme l'interrupteur, puis change une seule grandeur à la fois.</p>
      <Slider label="Tension U (V)" value={u} set={setU} min={1} max={12} />
      <Slider label="Résistance R (Ω)" value={r} set={setR} min={10} max={100} />
      <button className="rounded-xl bg-blue-600 px-4 text-white" aria-pressed={closed} onClick={() => setClosed(!closed)}>{closed ? "Ouvrir" : "Fermer"} l'interrupteur</button>
      <svg viewBox="0 0 320 130" className="w-full" role="img" aria-label={closed ? "Circuit fermé" : "Circuit ouvert"}>
        <path d="M40 50V20H130M190 20H280V110H190M130 110H40V80" fill="none" stroke="#0f172a" strokeWidth="3" />
        <path d="M25 58H55M33 72H47" stroke="#0f172a" strokeWidth="4" />
        <rect x="130" y="10" width="60" height="20" fill="white" stroke="#0f172a" strokeWidth="3" /><text x="153" y="25" fontSize="14">R</text>
        <path d={closed ? "M130 110H190" : "M130 110L180 85"} stroke="#c2410c" strokeWidth="4" />
        <circle cx="280" cy="65" r="18" fill="#facc15" fillOpacity={Math.min(1, i / 0.6)} stroke="#0f172a" />
      </svg>
      <p aria-live="polite"><b>I = U / R = {closed ? i.toFixed(2) : 0} A</b></p>
      <p>Simplification : résistance idéale ; la lampe n'est qu'un témoin lumineux, non compté dans R.</p>
      <Check question="Si U reste fixe et R double, l'intensité…" choices={["double", "est divisée par 2", "ne change pas"]} answer="est divisée par 2" />
    </section>
  );
}

const chain = ["Herbe", "Criquet", "Grenouille", "Serpent"];
function FoodChain() {
  const [gone, setGone] = useState(-1);
  return (
    <section className={card}>
      <h3 className="font-bold">Chaîne alimentaire</h3>
      <p>Consigne : retire un être vivant et observe ses voisins. La flèche signifie « est mangé par ».</p>
      <div className="flex flex-wrap items-center gap-2">
        {chain.map((name, k) => (
          <span key={name} className="flex items-center gap-2">
            <button className={`rounded-xl border px-3 ${gone === k ? "line-through opacity-50" : "bg-green-100"}`} aria-pressed={gone === k} onClick={() => setGone(gone === k ? -1 : k)}>{name}</button>
            {k < 3 && "→"}
          </span>
        ))}
      </div>
      <div aria-live="polite">
        {gone < 0 ? <p>La chaîne est complète.</p> : <>
          {gone > 0 && <p>{chain[gone - 1]} : tend à augmenter (un mangeur disparaît).</p>}
          {gone < 3 && <p>{chain[gone + 1]} : tend à diminuer (une nourriture disparaît).</p>}
        </>}
      </div>
      <p>Simplification : un vrai écosystème forme un réseau, avec plusieurs proies et prédateurs.</p>
      <Check question="Sans grenouilles, les criquets ont tendance à…" choices={["augmenter", "diminuer"]} answer="augmenter" />
    </section>
  );
}

export default function Labs() {
  return <div className="space-y-4"><Fractions /><Circuit /><FoodChain /></div>;
}
