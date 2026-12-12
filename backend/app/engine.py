"""Moteur pédagogique explicable de démonstration (pas un diagnostic médical)."""
from .data import SKILLS, QUESTIONS, LESSONS

THRESHOLD = 0.6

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
                           confidence=confidence, status=status, errors=st["errors"])

    weak = {s for s, v in skills.items() if v["status"] == "à renforcer"}
    roots = [s for s in SKILLS if s in weak and not weak & set(SKILLS[s][1])]
    path = [s for s in SKILLS if s in weak]
    answered = sum(st["total"] for st in stats.values())
    score = sum(st["ok"] for st in stats.values())
    return dict(score=score, total=answered, skills=skills, roots=roots, path=path)

def exercise(skill: str, level: int) -> dict:
    main, alt, example, items = LESSONS[skill]
    return dict(
        skill=skill,
        level=level,
        objective=f"Renforcer la compétence : {SKILLS[skill][0].lower()}.",
        explanation=main,
        alternative=alt,
        example=example,
        question=items[level - 1][0],
        strategy="Lis la consigne, repère les nombres utiles, puis écris une étape de calcul avant de répondre."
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
    return dict(
        correct=ok,
        message=message,
        correction=correction,
        next_level=min(3, level + 1) if ok else max(1, level - 1),
        completed=ok and level == 3
    )
