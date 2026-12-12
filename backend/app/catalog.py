"""Import CSV. Aucune correspondance avec les programmes officiels n'est présumée."""
import csv, io
from fastapi import HTTPException

FIELDS = ["niveau", "matiere", "chapitre", "lecon", "competence", "prerequis", "activite", "evaluation"]
LEVELS = {"1AC", "2AC", "3AC"}
SUBJECTS = {"Mathématiques", "Physique-chimie", "SVT"}

def parse(raw: bytes) -> list[dict]:
    if len(raw) > 500_000:
        raise HTTPException(413, "Fichier trop volumineux")
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(422, "Enregistrez le fichier en CSV UTF-8")
    sep = ";" if ";" in text.split("\n")[0] else ","
    reader = csv.DictReader(io.StringIO(text), delimiter=sep)
    if not set(FIELDS) <= set(reader.fieldnames or []):
        raise HTTPException(422, "Colonnes attendues : " + ", ".join(FIELDS))
    rows = [{k: (r[k] or "").strip() for k in FIELDS} for r in reader]
    for n, r in enumerate(rows, 2):
        if r["niveau"] not in LEVELS or r["matiere"] not in SUBJECTS or not r["chapitre"]:
            raise HTTPException(422, f"Ligne {n} : niveau, matière ou chapitre invalide")
    if not rows:
        raise HTTPException(422, "Fichier vide")
    return rows
