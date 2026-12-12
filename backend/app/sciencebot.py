"""Seul point d'appel à l'API IA. La clé reste côté serveur ; aucun nom d'élève n'est envoyé."""
import os, time
import httpx
from fastapi import HTTPException
from .data import LESSONS, SKILLS

calls: dict[str, list[float]] = {}

def connected() -> bool:
    return bool(os.getenv("LLM_API_KEY"))

def limit(uid: str):
    recent = [t for t in calls.get(uid, []) if time.time() - t < 60]
    if len(recent) >= 8:
        raise HTTPException(429, "Trop de demandes : attends une minute.")
    calls[uid] = recent + [time.time()]

def ask(system: str, messages: list[dict]) -> str:
    try:
        r = httpx.post("https://api.anthropic.com/v1/messages", timeout=45,
                       headers={"x-api-key": os.environ["LLM_API_KEY"], "anthropic-version": "2023-06-01"},
                       json=dict(model=os.getenv("LLM_MODEL") or "claude-sonnet-5-5", max_tokens=1500, system=system, messages=messages))
        r.raise_for_status()
        return "".join(b.get("text", "") for b in r.json()["content"])
    except (httpx.HTTPError, KeyError, ValueError):
        raise HTTPException(503, "Service IA indisponible. Réessaie plus tard.")

def tutor(message: str, history: list[dict], level: str, weak: list[str], path: list[str]) -> dict:
    if connected():
        system = (f"Tu es ScienceBot, tuteur scientifique pour un collégien marocain ({level}). Réponds en français simple et court. "
                  f"Matière : mathématiques. Compétences à renforcer : {', '.join(weak) or 'non connues'}. Parcours : {', '.join(path) or 'aucun'}. "
                  "Aide à raisonner : un indice ou une étape à la fois, puis une question. Ne donne pas la réponse d'un exercice d'emblée. "
                  "Encourage sans flatter. Si tu n'es pas sûr, dis-le. Reste sur les sujets scolaires ; ne demande aucune donnée personnelle. "
                  "Si l'élève semble en détresse ou en danger, invite-le à en parler tout de suite à un adulte de confiance.")
        return dict(mode="ia", reply=ask(system, history + [{"role": "user", "content": message}]))
    words = {"frac": "fraction", "dec": "décim", "prop": "proportion", "eq": "équation", "ops": "divis"}
    sid = next((s for s, w in words.items() if w in message.lower()), None)
    reply = (f"{SKILLS[sid][0]} : {LESSONS[sid][0]} Exemple : {LESSONS[sid][2]} À toi : quelle est la première étape ?" if sid
             else "En mode démonstration, je connais seulement : fractions, décimaux, proportionnalité, équations, division.")
    return dict(mode="demo", reply=reply)
