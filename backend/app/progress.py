"""Réévaluation explicable de la maîtrise après remédiation."""
from sqlalchemy import select
from .db import Attempt, Diagnostic

def profile(s, uid: str) -> dict:
    last = s.scalar(select(Diagnostic).where(Diagnostic.user_id == uid).order_by(Diagnostic.id.desc()))
    if not last:
        return dict(diagnostic=None, skills={}, path=[], progress=0, activities=[], exercises=0)
    attempts = s.scalars(select(Attempt).where(Attempt.user_id == uid).order_by(Attempt.id)).all()
    skills = {}
    for sid, v in last.result["skills"].items():
        done = [a for a in attempts if a.skill == sid and a.created >= last.created]
        current = v["mastery"]
        status = v["status"]
        if done and current is not None:
            rate = sum(a.correct for a in done) / len(done)
            current = round(0.4 * current + 0.6 * rate, 2)
            validated = any(a.correct and a.level == 3 for a in done)
            status = "acquise" if validated and current >= 0.6 else "à renforcer"
        skills[sid] = v | dict(initial=v["mastery"], mastery=current, status=status)
    known = [v["mastery"] for v in skills.values() if v["mastery"] is not None]
    return dict(
        diagnostic=last.result,
        skills=skills,
        path=[x for x in last.result["path"] if skills[x]["status"] != "acquise"],
        progress=round(100 * sum(known) / len(known)) if known else 0,
        exercises=len(attempts),
        activities=[dict(skill=skills[a.skill]["label"], level=a.level, correct=a.correct) for a in attempts[-5:][::-1]],
        study_plan=[item for item in last.result.get("study_plan", []) if skills[item["skill"]]["status"] != "acquise"],
        estimated_minutes=sum(item["duration_minutes"] for item in last.result.get("study_plan", []) if skills[item["skill"]]["status"] != "acquise"),
    )
