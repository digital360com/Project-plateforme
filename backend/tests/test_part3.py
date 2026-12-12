from fastapi.testclient import TestClient
from app.main import app

def test_bot_demo_et_studio(monkeypatch):
    monkeypatch.delenv("LLM_API_KEY", raising=False)
    with TestClient(app) as c:
        def auth(u, code):
            return {"Authorization": "Bearer " + c.post("/api/login", json={"user": u, "code": code}).json()["token"]}
        s, prof = auth("salma", "2222"), auth("prof", "9999")
        r = c.post("/api/chat", json={"message": "Les fractions ?"}, headers=s).json()
        assert r["mode"] == "demo" and "Fractions" in r["reply"]
        data = {"format": "fiche", "text": "Un circuit est une boucle. La pile fournit la tension."}
        assert c.post("/api/studio/transform", data=data, headers=s).status_code == 403
        draft = c.post("/api/studio/transform", data=data, headers=prof).json()["content"]
        assert c.get("/api/resources", headers=s).json() == []
        c.post("/api/resources", json={"title": "Circuit", "content": draft}, headers=prof)
        assert c.get("/api/resources", headers=s).json()[0]["title"] == "Circuit"
