import os
from datetime import datetime
from sqlalchemy import JSON, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from .data import QUESTIONS
from .engine import diagnose

db_engine = create_engine(os.getenv("DATABASE_URL") or "sqlite:///scienceboost.db")

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    role: Mapped[str]
    classe: Mapped[str]
    code: Mapped[str]  # code de DÉMONSTRATION, à remplacer par des mots de passe hachés

class Diagnostic(Base):
    __tablename__ = "diagnostics"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[str]
    result: Mapped[dict] = mapped_column(JSON)
    created: Mapped[datetime] = mapped_column(default=datetime.now)

class Attempt(Base):
    __tablename__ = "attempts"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[str]
    skill: Mapped[str]
    level: Mapped[int]
    correct: Mapped[bool]
    created: Mapped[datetime] = mapped_column(default=datetime.now)

class Group(Base):
    __tablename__ = "groups"
    skill: Mapped[str] = mapped_column(primary_key=True)
    members: Mapped[list] = mapped_column(JSON)

def init_db():
    Base.metadata.create_all(db_engine)
    with Session(db_engine) as s:
        if s.scalar(select(User)):
            return
        for uid, name, role, code in [("yassine", "Yassine (fictif)", "eleve", "1111"), ("salma", "Salma (fictive)", "eleve", "2222"),
                                      ("amine", "Amine (fictif)", "eleve", "3333"), ("prof", "Mme Benali (fictive)", "enseignant", "9999")]:
            s.add(User(id=uid, name=name, role=role, classe="1re année collège - A", code=os.getenv("DEMO_PASSWORD") or code))
        # Yassine n'a pas de diagnostic : il le passe pendant la démonstration
        for uid, wrong in [("salma", {"p1": "14", "p2": "202", "p3": "0"}), ("amine", {"f1": "4/5", "f2": "2/6", "f3": "4"})]:
            answers = {q["id"]: q["answer"] for q in QUESTIONS} | wrong
            s.add(Diagnostic(user_id=uid, result=diagnose(answers)))
        s.commit()

class Resource(Base):
    """Uniquement les contenus validés par un enseignant."""
    __tablename__ = "resources"
    id: Mapped[int] = mapped_column(primary_key=True)
    classe: Mapped[str]
    title: Mapped[str]
    content: Mapped[str]

class Content(Base):
    """Catalogue : visible par les élèves seulement après validation."""
    __tablename__ = "catalog"
    id: Mapped[int] = mapped_column(primary_key=True)
    data: Mapped[dict] = mapped_column(JSON)
    validated: Mapped[bool] = mapped_column(default=False)
