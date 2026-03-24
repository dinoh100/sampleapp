from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import date

from models.entities.applications import Application, ApplicationData
from models.entities.application_reviews import ApplicationReview
from models.entities.job_postings import JobPosting
from models.operations.create_application import create_application as create_application_op
from models.operations.create_review import create_review as create_review_op
from utils import log

logger = log.get_logger(__name__)
router = APIRouter(prefix="/applications", tags=["applications"])


class CreateApplicationRequest(BaseModel):
    applicant_name: str
    applicant_email: str
    applicant_phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    resume_url: Optional[str] = None
    cover_letter: Optional[str] = None
    location: Optional[str] = None
    remote_preferred: Optional[bool] = None
    highest_education: Optional[str] = None
    skills: Optional[List[str]] = None
    job_posting_id: Optional[str] = None
    job_title: str
    company_name: str
    department: Optional[str] = None
    source: Optional[str] = None
    years_of_experience: Optional[float] = None
    desired_salary: Optional[float] = None
    available_start_date: Optional[date] = None
    work_authorization: Optional[str] = None
    notes: Optional[str] = None


class CreateReviewRequest(BaseModel):
    stage: str
    reviewer_name: str
    reviewer_email: str
    decision: str
    score: Optional[int] = None
    strengths: Optional[str] = None
    concerns: Optional[str] = None
    notes: Optional[str] = None


@router.post("/", status_code=201)
async def create_application(request: CreateApplicationRequest):
    try:
        application = create_application_op(
            applicant_name=request.applicant_name,
            applicant_email=request.applicant_email,
            job_title=request.job_title,
            company_name=request.company_name,
            applicant_phone=request.applicant_phone,
            linkedin_url=request.linkedin_url,
            github_url=request.github_url,
            portfolio_url=request.portfolio_url,
            resume_url=request.resume_url,
            cover_letter=request.cover_letter,
            location=request.location,
            remote_preferred=request.remote_preferred,
            highest_education=request.highest_education,
            skills=request.skills,
            job_posting_id=request.job_posting_id,
            department=request.department,
            source=request.source,
            years_of_experience=request.years_of_experience,
            desired_salary=request.desired_salary,
            available_start_date=request.available_start_date,
            work_authorization=request.work_authorization,
            notes=request.notes,
        )
        # Increment application_count on the linked job posting
        if request.job_posting_id:
            posting = JobPosting.get(request.job_posting_id)
            if posting:
                updated = posting.data.model_copy(update={"application_count": posting.data.application_count + 1})
                JobPosting.update(request.job_posting_id, updated)

        return {"id": application.id, "data": application.data.model_dump(mode="json")}
    except Exception as e:
        logger.error(f"Failed to create application: {e}")
        raise HTTPException(status_code=500, detail="Failed to submit application")


@router.get("/")
async def list_applications(limit: Optional[int] = None):
    try:
        applications = Application.list(limit=limit)
        return [{"id": a.id, "data": a.data} for a in applications]
    except Exception as e:
        logger.error(f"Failed to list applications: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve applications")


@router.get("/{application_id}")
async def get_application(application_id: str):
    application = Application.get(application_id)
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"id": application.id, "data": application.data}


class UpdateApplicationStatusRequest(BaseModel):
    status: str


@router.patch("/{application_id}")
async def update_application_status(application_id: str, request: UpdateApplicationStatusRequest):
    allowed = {"submitted", "reviewing", "interview", "offer", "rejected", "withdrawn"}
    if request.status not in allowed:
        raise HTTPException(status_code=422, detail=f"status must be one of {allowed}")
    application = Application.get(application_id)
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    updated = application.data.model_copy(update={"status": request.status})
    Application.update(application_id, updated)
    refreshed = Application.get(application_id)
    return {"id": refreshed.id, "data": refreshed.data.model_dump(mode="json")}


@router.post("/{application_id}/reviews", status_code=201)
async def create_review(application_id: str, request: CreateReviewRequest):
    application = Application.get(application_id)
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    try:
        review = create_review_op(
            application_id=application_id,
            stage=request.stage,
            reviewer_name=request.reviewer_name,
            reviewer_email=request.reviewer_email,
            decision=request.decision,
            score=request.score,
            strengths=request.strengths,
            concerns=request.concerns,
            notes=request.notes,
        )
        return {"id": review.id, "data": review.data}
    except Exception as e:
        logger.error(f"Failed to create review: {e}")
        raise HTTPException(status_code=500, detail="Failed to submit review")


@router.get("/{application_id}/reviews")
async def list_reviews(application_id: str):
    try:
        all_reviews = ApplicationReview.list()
        reviews = [r for r in all_reviews if r.data.application_id == application_id]
        return [{"id": r.id, "data": r.data} for r in reviews]
    except Exception as e:
        logger.error(f"Failed to list reviews: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve reviews")
