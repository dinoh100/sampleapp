from datetime import date, datetime, timezone
from typing import Optional
from models.entities.offers import Offer, OfferData


def create_offer(
    application_id: str,
    applicant_name: str,
    job_title: str,
    salary_offered: float,
    start_date: date,
    expiry_date: date,
    currency: str = "USD",
    equity_percent: Optional[float] = None,
    signing_bonus: Optional[float] = None,
    notes: Optional[str] = None,
) -> Offer:
    data = OfferData(
        application_id=application_id,
        applicant_name=applicant_name,
        job_title=job_title,
        salary_offered=salary_offered,
        currency=currency,
        equity_percent=equity_percent,
        signing_bonus=signing_bonus,
        start_date=start_date,
        expiry_date=expiry_date,
        notes=notes,
        offered_at=datetime.now(timezone.utc),
    )
    return Offer.create(data)
