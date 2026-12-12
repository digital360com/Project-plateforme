from pathlib import Path
from fastapi.testclient import TestClient
from app.main import app

def test_catalogue_visible_apres_validation():
    csv = (Path(__file__).parents[2] / "catalogue_modele.csv").read_bytes()
    with TestClient(app) as c:
        def auth(u, code):
            return {"Authorization": "Bearer " + c.post("/api/login", json={"user": u, "code": code}).json()["token"]}
        s, prof = auth("amine", "3333"), auth("prof", "9999")
        assert c.post("/api/catalog/import", files={"file": ("m.csv", csv)}, headers=s).status_code == 403
        assert c.post("/api/catalog/import", files={"file": ("m.csv", csv)}, headers=prof).json()["imported"] == 3
        assert c.get("/api/catalog", headers=s).json() == []
        first = c.get("/api/catalog", headers=prof).json()[0]["id"]
        c.post(f"/api/catalog/{first}/validate", headers=prof)
        assert len(c.get("/api/catalog", headers=s).json()) == 1
