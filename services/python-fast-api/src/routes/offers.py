from datetime import date, datetime, timezone
from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel
from models.entities.applications import Application
from models.entities.offers import Offer
from models.operations.create_offer import create_offer

router = APIRouter(prefix="/applications", tags=["offers"])


class CreateOfferRequest(BaseModel):
    salary_offered: float
    start_date: date
    expiry_date: date
    currency: str = "USD"
    equity_percent: Optional[float] = None
    signing_bonus: Optional[float] = None
    notes: Optional[str] = None


class UpdateOfferStatusRequest(BaseModel):
    status: str  # accepted | declined | rescinded


@router.post("/{application_id}/offers", status_code=201)
def create_offer_for_application(application_id: str, body: CreateOfferRequest):
    application = Application.get(application_id)
    offer = create_offer(
        application_id=application_id,
        applicant_name=application.data.applicant_name,
        job_title=application.data.job_title,
        salary_offered=body.salary_offered,
        start_date=body.start_date,
        expiry_date=body.expiry_date,
        currency=body.currency,
        equity_percent=body.equity_percent,
        signing_bonus=body.signing_bonus,
        notes=body.notes,
    )
    return {"id": offer.id, "data": offer.data.model_dump(mode="json")}


@router.get("/{application_id}/offers")
def list_offers_for_application(application_id: str):
    all_offers = Offer.list()
    return [
        {"id": o.id, "data": o.data.model_dump(mode="json")}
        for o in all_offers
        if o.data.application_id == application_id
    ]


# Standalone offer routes for status updates
offers_router = APIRouter(prefix="/offers", tags=["offers"])


@offers_router.patch("/{offer_id}")
def update_offer_status(offer_id: str, body: UpdateOfferStatusRequest):
    allowed = {"accepted", "declined", "rescinded"}
    if body.status not in allowed:
        from fastapi import HTTPException
        raise HTTPException(status_code=422, detail=f"status must be one of {allowed}")
    offer = Offer.get(offer_id)
    updated_data = offer.data.model_copy(update={
        "status": body.status,
        "responded_at": datetime.now(timezone.utc) if body.status in {"accepted", "declined"} else offer.data.responded_at,
    })
    Offer.update(offer_id, updated_data)
    updated = Offer.get(offer_id)
    return {"id": updated.id, "data": updated.data.model_dump(mode="json")}


@offers_router.get("/{offer_id}")
def get_offer(offer_id: str):
    offer = Offer.get(offer_id)
    return {"id": offer.id, "data": offer.data.model_dump(mode="json")}
