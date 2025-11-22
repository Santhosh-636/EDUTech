from datetime import datetime, timedelta
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Response
from jose import jwt
from passlib.context import CryptContext
from pydantic import BaseModel

from ..db import get_db

router = APIRouter(prefix="/auth", tags=["auth"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET_KEY = "attentio-edu-secret-key"  # demo only; move to env for production
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


class SignupPayload(BaseModel):
    name: str
    email: str
    password: str


class LoginPayload(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


@router.post("/signup", response_model=dict)
async def signup(payload: SignupPayload, db=Depends(get_db)) -> Any:
    existing = await db["users"].find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    doc = {
        "name": payload.name,
        "email": payload.email,
        "password_hash": hash_password(payload.password),
        "created_at": datetime.utcnow(),
        "settings": {
            "mode": "focus",
            "focus_threshold": 70,
            "reminder_enabled": True,
        },
    }
    result = await db["users"].insert_one(doc)
    return {"id": str(result.inserted_id), "name": payload.name, "email": payload.email}


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginPayload, db=Depends(get_db)) -> Any:
    user = await db["users"].find_one({"email": payload.email})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    user_id = str(user["_id"])
    access_token = create_access_token({"sub": user_id})
    user_public = {"id": user_id, "name": user.get("name"), "email": user.get("email")}
    return TokenResponse(access_token=access_token, user=user_public)


@router.post("/logout", status_code=204)
async def logout() -> Response:
    # Stateless JWT: frontend just discards token; we simply return 204.
    return Response(status_code=204)
