import hashlib, hmac, os, secrets
from fastapi import Header, HTTPException
from sqlalchemy.orm import Session
from .db import User, db_engine

SECRET = (os.getenv("APP_SECRET") or secrets.token_hex(32)).encode()

def sign(uid: str) -> str:
    return uid + "." + hmac.new(SECRET, uid.encode(), hashlib.sha256).hexdigest()

def current_user(authorization: str = Header("")) -> User:
    token = authorization.removeprefix("Bearer ")
    uid = token.split(".")[0]
    if not hmac.compare_digest(token.encode(), sign(uid).encode()):
        raise HTTPException(401, "Connexion requise")
    with Session(db_engine) as s:
        user = s.get(User, uid)
    if not user:
        raise HTTPException(401, "Compte inconnu")
    return user
