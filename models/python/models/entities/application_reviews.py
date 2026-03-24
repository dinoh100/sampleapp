from typing import Optional
from datetime import datetime
from pydantic import BaseModel
from clients.couchbase import BaseModelCouchbase


class ApplicationReviewData(BaseModel):
    application_id: str
    stage: str  # screening, technical, cultural, final
    reviewer_name: str
    reviewer_email: str
    decision: str  # advance, hold, reject
    score: Optional[int] = None  # 1-5
    strengths: Optional[str] = None
    concerns: Optional[str] = None
    notes: Optional[str] = None
    reviewed_at: datetime


class ApplicationReview(BaseModelCouchbase[ApplicationReviewData]):
    _collection_name = "application_reviews"
    _service_instance = "couchbase-server"
