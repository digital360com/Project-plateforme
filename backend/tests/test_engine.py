from app.data import QUESTIONS
from app.engine import diagnose, check

def test_yassine_la_cause_est_dans_les_fractions():
    answers = {q["id"]: q["answer"] for q in QUESTIONS}
    answers.update(f1="4/5", f2="2/6", p1="14", p2="202", p3="50")
    r = diagnose(answers)
    assert r["roots"] == ["frac"]
    assert r["path"] == ["frac", "prop"]

def test_une_seule_erreur_ne_conclut_pas():
    r = diagnose({"o1": "0"})
    assert r["skills"]["ops"]["status"] == "à vérifier" and r["path"] == []

def test_adaptation():
    assert check("frac", 1, "5")["next_level"] == 2
    assert check("frac", 2, "0")["next_level"] == 1
