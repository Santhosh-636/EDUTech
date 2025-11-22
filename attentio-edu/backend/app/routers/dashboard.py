from fastapi import APIRouter, Depends
from typing import Any

from ..db import get_db

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary/{student_id}")
async def get_dashboard_summary(student_id: str, db=Depends(get_db)) -> Any:
    pipeline = [
        {"$match": {"student_id": student_id}},
        {"$unwind": "$metrics"},
        {
            "$group": {
                "_id": None,
                "avg_attention": {"$avg": "$metrics.attention_score"},
                "total_points": {"$sum": 1},
            }
        },
    ]
    cursor = db["attention_sessions"].aggregate(pipeline)
    agg = await cursor.to_list(length=1)
    if not agg:
        return {"student_id": student_id, "total_focus_minutes": 0, "average_attention": 0}
    avg_attention = agg[0]["avg_attention"]
    # metrics are currently sent every 5 seconds from the frontend
    total_seconds = agg[0]["total_points"] * 5
    total_minutes = total_seconds / 60.0
    return {"student_id": student_id, "total_focus_minutes": total_minutes, "average_attention": avg_attention}
