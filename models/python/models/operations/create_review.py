from datetime import datetime, timezone
from typing import Optional
from models.entities.application_reviews import ApplicationReview, ApplicationReviewData


def create_review(
    application_id: str,
    stage: str,
    reviewer_name: str,
    reviewer_email: str,
    decision: str,
    score: Optional[int] = None,
    strengths: Optional[str] = None,
    concerns: Optional[str] = None,
    notes: Optional[str] = None,
) -> ApplicationReview:
    data = ApplicationReviewData(
        application_id=application_id,
        stage=stage,
        reviewer_name=reviewer_name,
        reviewer_email=reviewer_email,
        decision=decision,
        score=score,
        strengths=strengths,
        concerns=concerns,
        notes=notes,
        reviewed_at=datetime.now(timezone.utc),
    )
    return ApplicationReview.create(data)
