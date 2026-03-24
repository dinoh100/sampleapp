from typing import Optional
from datetime import date, datetime
from pydantic import BaseModel
from clients.couchbase import BaseModelCouchbase


class OfferData(BaseModel):
    application_id: str
    applicant_name: str       # denormalized for quick reads
    job_title: str            # denormalized for quick reads
    salary_offered: float
    currency: str = "USD"
    equity_percent: Optional[float] = None   # e.g. 0.25 means 0.25%
    signing_bonus: Optional[float] = None
    start_date: date
    expiry_date: date
    status: str = "pending"   # pending | accepted | declined | rescinded
    notes: Optional[str] = None
    offered_at: datetime      # set server-side
    responded_at: Optional[datetime] = None  # set when candidate responds


class Offer(BaseModelCouchbase[OfferData]):
    _collection_name = "offers"
    _service_instance = "couchbase-server"
