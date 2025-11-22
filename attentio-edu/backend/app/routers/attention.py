from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from typing import Any
from bson import ObjectId

from ..db import get_db
from ..models import AttentionSessionCreate, PomodoroStart, PomodoroEnd

router = APIRouter(prefix="/attention", tags=["attention"])


@router.post("/metrics")
async def save_attention_metrics(payload: AttentionSessionCreate, db=Depends(get_db)) -> Any:
    doc = payload.dict(by_alias=True)
    doc["created_at"] = datetime.utcnow()
    result = await db["attention_sessions"].insert_one(doc)
    return {"session_id": str(result.inserted_id)}


@router.post("/pomodoro/start")
async def start_pomodoro(payload: PomodoroStart, db=Depends(get_db)) -> Any:
    doc = payload.dict()
    doc["status"] = "running"
    doc["started_at"] = datetime.utcnow()
    result = await db["pomodoro_sessions"].insert_one(doc)
    return {"session_id": str(result.inserted_id)}


@router.post("/pomodoro/end")
async def end_pomodoro(payload: PomodoroEnd, db=Depends(get_db)) -> Any:
    try:
        session_oid = ObjectId(payload.session_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid session_id")

    session = await db["pomodoro_sessions"].find_one({"_id": session_oid})
    if not session:
        raise HTTPException(status_code=404, detail="Pomodoro session not found")
    suggestion = "great_job"
    if payload.average_attention < 0.4:
        suggestion = "take_break"
    elif payload.average_attention < 0.7:
        suggestion = "focus_more"
    await db["pomodoro_sessions"].update_one(
        {"_id": session_oid},
        {"$set": {"status": "finished", "average_attention": payload.average_attention, "ended_at": datetime.utcnow(), "suggestion": suggestion}},
    )
    return {"suggestion": suggestion}
