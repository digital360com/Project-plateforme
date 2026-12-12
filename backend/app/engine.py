"""Moteur pédagogique explicable de démonstration (pas un diagnostic médical)."""
from .data import SKILLS, QUESTIONS, LESSONS

THRESHOLD = 0.6
DURATION = {"ops": 15, "frac": 20, "dec": 15, "prop": 20, "eq": 20}
SUCCESS = {
    "ops": "Réussir au moins 2 exercices sur 3 sans aide.",
    "frac": "Représenter et calculer des fractions avec une méthode correcte.",
    "dec": "Comparer et calculer des nombres décimaux en alignant les virgules.",
    "prop": "Résoudre une situation de proportionnalité en passant par l'unité.",
    "eq": "Isoler l'inconnue en effectuant la même opération des deux côtés.",
}

def norm(v: str) -> str:
    return v.strip().replace(" ", "").replace(".", ",").lower()

def diagnose(answers: dict[str, str]) -> dict:
    stats = {s: {"ok": 0, "total": 0, "hints": 0, "errors": []} for s in SKILLS}
    for question in QUESTIONS:
        if question["id"] not in answers:
            continue
        given, st = norm(answers[question["id"]]), stats[question["skill"]]
        st["total"] += 1
        if given == norm(question["answer"]):
            st["ok"] += 1
            continue
        kind, prereq = next((v for k, v in question["errors"].items() if norm(k) == given),
                            ("Réponse incorrecte à revoir", None))
        st["errors"].append(kind)
        if prereq:
            stats[prereq]["hints"] += 1

    skills = {}
    for sid, st in stats.items():
        n = st["total"] + st["hints"]
        mastery = round(st["ok"] / n, 2) if n else None
        confidence = "élevée" if n >= 3 else "moyenne" if n == 2 else "faible"
        status = ("non évaluée" if mastery is None else "acquise" if mastery >= THRESHOLD
                  else "à vérifier" if n < 2 else "à renforcer")
        skills[sid] = dict(label=SKILLS[sid][0], prereqs=SKILLS[sid][1], mastery=mastery,
                           confidence=confidence, status=status, errors=st["errors"],
                           correct=st["ok"], answered=st["total"])

    weak = {s for s, v in skills.items() if v["status"] == "à renforcer"}
    roots = [s for s in SKILLS if s in weak and not weak & set(SKILLS[s][1])]
    path = [s for s in SKILLS if s in weak]
    plan = []
    for index, sid in enumerate(path, 1):
        item = skills[sid]
        cause = ", ".join(item["errors"]) if item["errors"] else "Maîtrise encore insuffisante"
        plan.append({
            "skill": sid, "title": item["label"], "step": index,
            "priority": "prioritaire" if sid in roots else "consolidation",
            "reason": cause,
            "duration_minutes": DURATION[sid],
            "objective": f"Renforcer : {item['label'].lower()}.",
            "success_criteria": SUCCESS[sid],
            "prerequisites": [SKILLS[p][0] for p in SKILLS[sid][1]],
            "activity_sequence": ["Comprendre la notion avec une explication courte",
                                 "Observer un exemple guidé",
                                 "Résoudre un exercice de niveau 1, puis progresser selon le résultat"]
        })
    answered = sum(st["total"] for st in stats.values())
    score = sum(st["ok"] for st in stats.values())
    return dict(score=score, total=answered, skills=skills, roots=roots, path=path,
                study_plan=plan,
                estimated_minutes=sum(x["duration_minutes"] for x in plan),
                completion_message=("Ton parcours est prêt : commence par la compétence prioritaire."
                                    if plan else "Aucune lacune confirmée par ce diagnostic. Continue à t'entraîner."))

def exercise(skill: str, level: int) -> dict:
    main, alt, example, items = LESSONS[skill]
    return dict(
        skill=skill, level=level,
        objective=f"Renforcer la compétence : {SKILLS[skill][0].lower()}.",
        explanation=main, alternative=alt, example=example,
        question=items[level - 1][0],
        strategy="Lis la consigne, repère les nombres utiles, puis écris une étape de calcul avant de répondre.",
        hint=("Commence par reformuler la question avec tes propres mots."
              if level == 1 else "Compare ton raisonnement avec l'exemple avant de calculer.")
    )

def check(skill: str, level: int, answer: str) -> dict:
    expected = LESSONS[skill][3][level - 1][1]
    ok = norm(answer) == norm(expected)
    if ok:
        message = "Bravo ! Ta réponse est correcte. Tu peux passer à l'étape suivante."
        correction = "Tu as appliqué la bonne méthode. Essaie maintenant un exercice un peu plus difficile."
    else:
        message = "Ce n'est pas encore la bonne réponse. Prends le temps de revoir la méthode."
        correction = f"Réponse attendue : {expected}. Reprends l'explication, observe l'exemple, puis réessaie."
    return dict(correct=ok, message=message, correction=correction,
                next_level=min(3, level + 1) if ok else max(1, level - 1),
                completed=ok and level == 3)
