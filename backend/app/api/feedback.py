from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.core.security import get_or_create_user
from app.db.supabase_client import get_supabase_client

router = APIRouter(prefix="/api/feedback", tags=["feedback"])


class FeedbackRequest(BaseModel):
    message_id: str
    rating: int  # 1 or -1
    comment: str | None = None


@router.post("")
async def submit_feedback(request: FeedbackRequest, user_id: str = Depends(get_or_create_user)):
    supabase = get_supabase_client()
    if supabase:
        supabase.table("feedback").insert({
            "user_id": user_id,
            "message_id": request.message_id,
            "rating": request.rating,
            "comment": request.comment,
        }).execute()
    return {"status": "recorded"}
