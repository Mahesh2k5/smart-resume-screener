from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ─── Job Schemas ────────────────────────────────────────────────────────────

class JobCreate(BaseModel):
    title: str
    description: str


class JobResponse(BaseModel):
    id: int
    title: str
    description: str
    created_at: datetime
    resume_count: int = 0
    avg_score: Optional[float] = None

    class Config:
        from_attributes = True


class JobListItem(BaseModel):
    id: int
    title: str
    created_at: datetime
    resume_count: int = 0
    avg_score: Optional[float] = None

    class Config:
        from_attributes = True


# ─── Resume Schemas ─────────────────────────────────────────────────────────

class ResumeResponse(BaseModel):
    id: int
    job_id: int
    filename: str
    skills: Optional[List[str]] = None
    experience: Optional[List[dict]] = None
    education: Optional[List[dict]] = None
    total_years: Optional[float] = None
    score: Optional[float] = None
    justification: Optional[str] = None
    strengths: Optional[List[str]] = None
    gaps: Optional[List[str]] = None
    status: str
    error_message: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Stats Schema ────────────────────────────────────────────────────────────

class StatsResponse(BaseModel):
    total_jobs: int
    total_resumes: int
    avg_score: Optional[float]
    top_score: Optional[float]
