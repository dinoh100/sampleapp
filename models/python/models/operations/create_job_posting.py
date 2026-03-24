from datetime import date
from typing import Optional, List
from models.entities.job_postings import JobPosting, JobPostingData


def create_job_posting(
    title: str,
    description: str,
    requirements: str,
    department: str,
    location: str,
    remote_allowed: bool = False,
    employment_type: str = "full_time",
    salary_min: Optional[float] = None,
    salary_max: Optional[float] = None,
    currency: str = "USD",
    skills_required: Optional[List[str]] = None,
    status: str = "open",
    closing_date: Optional[date] = None,
    hiring_manager: Optional[str] = None,
    team_size: Optional[int] = None,
) -> JobPosting:
    data = JobPostingData(
        title=title,
        description=description,
        requirements=requirements,
        department=department,
        location=location,
        remote_allowed=remote_allowed,
        employment_type=employment_type,
        salary_min=salary_min,
        salary_max=salary_max,
        currency=currency,
        skills_required=skills_required or [],
        status=status,
        posted_date=date.today(),
        closing_date=closing_date,
        hiring_manager=hiring_manager,
        team_size=team_size,
        application_count=0,
    )
    return JobPosting.create(data)
