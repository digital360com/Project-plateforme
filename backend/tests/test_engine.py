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


def test_retour_pedagogique_en_cas_erreur():
    from app.engine import exercise
    ex = exercise("frac", 1)
    assert ex["objective"]
    assert ex["strategy"]
    result = check("frac", 1, "mauvaise réponse")
    assert result["correct"] is False
    assert "Réponse attendue" in result["correction"]
    assert result["next_level"] == 1

def test_retour_pedagogique_si_reponse_correcte():
    result = check("frac", 1, "5")
    assert result["correct"] is True
    assert "Bravo" in result["message"]
    assert result["next_level"] == 2


def test_plan_personnalise_est_ordonne_et_explicable():
    answers = {q["id"]: q["answer"] for q in QUESTIONS}
    answers.update(f1="4/5", f2="2/6", p1="14", p2="202", p3="50")
    result = diagnose(answers)
    assert result["roots"] == ["frac"]
    assert [step["skill"] for step in result["study_plan"]] == ["frac", "prop"]
    assert result["study_plan"][0]["priority"] == "prioritaire"
    assert result["study_plan"][0]["duration_minutes"] > 0
    assert result["estimated_minutes"] == sum(x["duration_minutes"] for x in result["study_plan"])
    assert result["study_plan"][0]["activity_sequence"]
