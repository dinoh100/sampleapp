from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import date

from models.entities.job_postings import JobPosting
from models.operations.create_job_posting import create_job_posting as create_job_posting_op
from utils import log

logger = log.get_logger(__name__)
router = APIRouter(prefix="/job-postings", tags=["job-postings"])


class CreateJobPostingRequest(BaseModel):
    title: str
    description: str
    requirements: str
    department: str
    location: str
    remote_allowed: bool = False
    employment_type: str = "full_time"
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    currency: str = "USD"
    skills_required: Optional[List[str]] = None
    status: str = "open"
    closing_date: Optional[date] = None
    hiring_manager: Optional[str] = None
    team_size: Optional[int] = None


@router.post("/", status_code=201)
async def create_job_posting(request: CreateJobPostingRequest):
    try:
        posting = create_job_posting_op(
            title=request.title,
            description=request.description,
            requirements=request.requirements,
            department=request.department,
            location=request.location,
            remote_allowed=request.remote_allowed,
            employment_type=request.employment_type,
            salary_min=request.salary_min,
            salary_max=request.salary_max,
            currency=request.currency,
            skills_required=request.skills_required,
            status=request.status,
            closing_date=request.closing_date,
            hiring_manager=request.hiring_manager,
            team_size=request.team_size,
        )
        return {"id": posting.id, "data": posting.data}
    except Exception as e:
        logger.error(f"Failed to create job posting: {e}")
        raise HTTPException(status_code=500, detail="Failed to create job posting")


@router.get("/")
async def list_job_postings(status: Optional[str] = None, limit: Optional[int] = None):
    try:
        postings = JobPosting.list(limit=limit)
        if status:
            postings = [p for p in postings if p.data.status == status]
        return [{"id": p.id, "data": p.data} for p in postings]
    except Exception as e:
        logger.error(f"Failed to list job postings: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve job postings")


@router.get("/{posting_id}")
async def get_job_posting(posting_id: str):
    posting = JobPosting.get(posting_id)
    if posting is None:
        raise HTTPException(status_code=404, detail="Job posting not found")
    return {"id": posting.id, "data": posting.data}
