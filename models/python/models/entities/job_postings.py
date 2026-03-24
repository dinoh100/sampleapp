from typing import Optional, List
from datetime import date
from pydantic import BaseModel
from clients.couchbase import BaseModelCouchbase


class JobPostingData(BaseModel):
    title: str
    description: str
    requirements: str
    department: str
    location: str
    remote_allowed: bool = False
    employment_type: str = "full_time"  # full_time, part_time, contract, internship
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    currency: str = "USD"
    skills_required: List[str] = []
    status: str = "open"  # draft, open, closed, filled
    posted_date: date
    closing_date: Optional[date] = None
    hiring_manager: Optional[str] = None
    team_size: Optional[int] = None
    application_count: int = 0


class JobPosting(BaseModelCouchbase[JobPostingData]):
    _collection_name = "job_postings"
    _service_instance = "couchbase-server"
