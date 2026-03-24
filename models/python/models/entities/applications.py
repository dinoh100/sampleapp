from typing import Optional, List
from datetime import date
from pydantic import BaseModel
from clients.couchbase import BaseModelCouchbase


class ApplicationData(BaseModel):
    # Applicant info
    applicant_name: str
    applicant_email: str
    applicant_phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    resume_url: Optional[str] = None
    cover_letter: Optional[str] = None

    # Location & work prefs
    location: Optional[str] = None
    remote_preferred: Optional[bool] = None

    # Education & skills
    highest_education: Optional[str] = None  # high_school, bachelors, masters, phd, other
    skills: List[str] = []

    # Job info
    job_posting_id: Optional[str] = None  # FK -> JobPosting.id; null = open application
    job_title: str
    company_name: str
    department: Optional[str] = None

    # Application lifecycle
    status: str = "submitted"  # submitted, reviewing, interview, offer, rejected, withdrawn
    applied_date: date
    source: Optional[str] = None  # e.g. LinkedIn, Referral, Company Site

    # Screening
    years_of_experience: Optional[float] = None
    desired_salary: Optional[float] = None
    available_start_date: Optional[date] = None
    work_authorization: Optional[str] = None  # citizen, permanent_resident, visa_h1b, etc.
    notes: Optional[str] = None


class Application(BaseModelCouchbase[ApplicationData]):
    _collection_name = "applications"
    _service_instance = "couchbase-server"
