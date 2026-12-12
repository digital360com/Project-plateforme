from fastapi.testclient import TestClient
from app.data import QUESTIONS
from app.main import app

def test_parcours_complet_et_droits():
    with TestClient(app) as c:
        def auth(u, code):
            return {"Authorization": "Bearer " + c.post("/api/login", json={"user": u, "code": code}).json()["token"]}
        y, prof = auth("yassine", "1111"), auth("prof", "9999")
        assert c.get("/api/me").status_code == 401
        assert c.get("/api/class", headers=y).status_code == 403
        answers = {q["id"]: q["answer"] for q in QUESTIONS} | dict(f1="4/5", f2="2/6", p1="14", p2="202", p3="50")
        assert c.post("/api/diagnostic", json={"answers": answers}, headers=y).json()["roots"] == ["frac"]
        before = c.get("/api/me", headers=y).json()["skills"]["frac"]["mastery"]
        for level, ans in enumerate(["5", "15", "35"], 1):
            c.post("/api/exercise/check", json={"skill": "frac", "level": level, "answer": ans}, headers=y)
        after = c.get("/api/me", headers=y).json()["skills"]["frac"]
        assert after["mastery"] > before and after["status"] == "acquise"
        assert "Yassine (fictif)" in c.post("/api/groups/prop", headers=prof).json()
