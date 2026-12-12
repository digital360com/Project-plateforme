from contextlib import asynccontextmanager
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from fastapi import Depends, FastAPI, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from . import catalog, engine, sciencebot, studio
from .auth import current_user, sign
from .data import QUESTIONS, LESSONS
from .db import Attempt, Content, Resource, Diagnostic as DiagnosticRow, Group, User, db_engine, init_db
from .progress import profile

@asynccontextmanager
async def lifespan(_):
    init_db()
    yield

app = FastAPI(title="SCIENCE BOOST API", version="0.2", lifespan=lifespan)

class Diagnostic(BaseModel):
    answers: dict[str, str] = Field(max_length=50)

class Answer(BaseModel):
    skill: str
    level: int = Field(ge=1, le=3)
    answer: str = Field(max_length=30)

def known(skill: str):
    if skill not in LESSONS:
        raise HTTPException(404, "Compétence inconnue")

@app.get("/api/questions")
def questions():
    # les bonnes réponses ne sont jamais envoyées au navigateur
    return [{k: q[k] for k in ("id", "skill", "text", "choices")} for q in QUESTIONS]

@app.post("/api/diagnostic")
def diagnostic(body: Diagnostic, user: User = Depends(current_user)):
    result = engine.diagnose(body.answers)
    with Session(db_engine) as s:
        s.add(DiagnosticRow(user_id=user.id, result=result))
        s.commit()
    return result

@app.get("/api/exercise/{skill}/{level}")
def get_exercise(skill: str, level: int):
    known(skill)
    if level not in (1, 2, 3):
        raise HTTPException(422, "Niveau entre 1 et 3")
    return engine.exercise(skill, level)

@app.post("/api/exercise/check")
def check(body: Answer, user: User = Depends(current_user)):
    known(body.skill)
    result = engine.check(body.skill, body.level, body.answer)
    with Session(db_engine) as s:
        s.add(Attempt(user_id=user.id, skill=body.skill, level=body.level, correct=result["correct"]))
        s.commit()
    return result

class Login(BaseModel):
    user: str = Field(max_length=30)
    code: str = Field(max_length=30)

@app.post("/api/login")
def login(body: Login):
    with Session(db_engine) as s:
        user = s.get(User, body.user)
    if not user or user.code != body.code:
        raise HTTPException(401, "Identifiant ou code incorrect")
    return dict(token=sign(user.id), name=user.name, role=user.role, classe=user.classe)

@app.get("/api/me")
def me(user: User = Depends(current_user)):
    with Session(db_engine) as s:
        return profile(s, user.id)

def teacher(user: User = Depends(current_user)) -> User:
    if user.role != "enseignant":
        raise HTTPException(403, "Réservé aux enseignants")
    return user

@app.get("/api/class")
def classroom(user: User = Depends(teacher)):
    with Session(db_engine) as s:
        pupils = s.scalars(select(User).where(User.role == "eleve", User.classe == user.classe)).all()
        students = [dict(id=p.id, name=p.name, **profile(s, p.id)) for p in pupils]
        groups = {g.skill: g.members for g in s.scalars(select(Group))}
    gaps = {}
    for st in students:
        for sid in st["path"]:
            gaps.setdefault(sid, dict(label=st["skills"][sid]["label"], students=[]))["students"].append(st["name"])
    return dict(classe=user.classe, students=students, gaps=gaps, groups=groups)

@app.post("/api/groups/{skill}")
def make_group(skill: str, user: User = Depends(teacher)):
    known(skill)
    members = classroom(user)["gaps"].get(skill, {}).get("students", [])
    if not members:
        raise HTTPException(409, "Aucun élève concerné")
    with Session(db_engine) as s:
        s.merge(Group(skill=skill, members=members))
        s.commit()
    return members

class Chat(BaseModel):
    message: str = Field(min_length=1, max_length=600)
    history: list[dict] = Field(default=[], max_length=20)

@app.get("/api/status")
def status():
    return dict(ai=sciencebot.connected())

@app.post("/api/chat")
def chat(body: Chat, user: User = Depends(current_user)):
    sciencebot.limit(user.id)
    with Session(db_engine) as s:
        p = profile(s, user.id)
    weak = [p["skills"][x]["label"] for x in p["path"]]
    history = [{"role": m["role"], "content": str(m.get("content", ""))[:1500]}
               for m in body.history[-6:] if m.get("role") in ("user", "assistant")]
    return sciencebot.tutor(body.message, history, user.classe, weak, weak)

@app.post("/api/studio/transform")
def transform(format: str = Form(), text: str = Form(""), file: UploadFile | None = None, user: User = Depends(teacher)):
    if format not in studio.FORMATS:
        raise HTTPException(422, "Format inconnu")
    source = studio.pdf_text(file.file.read(5_000_001)) if file else text.strip()[:12000]
    if not source:
        raise HTTPException(422, "Ajoutez un PDF ou un texte")
    sciencebot.limit(user.id)
    return studio.transform(source, format)

class Publish(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    content: str = Field(min_length=1, max_length=20000)

@app.post("/api/resources")
def publish(body: Publish, user: User = Depends(teacher)):
    with Session(db_engine) as s:
        s.add(Resource(classe=user.classe, title=body.title, content=body.content))
        s.commit()
    return dict(ok=True)

@app.get("/api/resources")
def resources(user: User = Depends(current_user)):
    with Session(db_engine) as s:
        rows = s.scalars(select(Resource).where(Resource.classe == user.classe))
        return [dict(id=r.id, title=r.title, content=r.content) for r in rows]

@app.get("/api/catalog")
def list_catalog(user: User = Depends(current_user)):
    with Session(db_engine) as s:
        rows = s.scalars(select(Content)).all()
        return [r.data | dict(id=r.id, validated=r.validated) for r in rows if r.validated or user.role == "enseignant"]

@app.post("/api/catalog/import")
def import_catalog(file: UploadFile, user: User = Depends(teacher)):
    rows = catalog.parse(file.file.read(500_001))
    with Session(db_engine) as s:
        s.add_all([Content(data=r) for r in rows])
        s.commit()
    return dict(imported=len(rows))

@app.post("/api/catalog/{item}/validate")
def validate(item: int, user: User = Depends(teacher)):
    with Session(db_engine) as s:
        row = s.get(Content, item)
        if not row:
            raise HTTPException(404, "Contenu inconnu")
        row.validated = True
        s.commit()
    return dict(ok=True)

# En production, FastAPI sert aussi l'interface compilée (à laisser en fin de fichier)
dist = Path(__file__).parents[2] / "frontend" / "dist"
if dist.is_dir():
    app.mount("/", StaticFiles(directory=dist, html=True))
