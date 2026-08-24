from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from database import get_db
from models import Job, Resume
from schemas import JobCreate, JobResponse, JobListItem

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])


@router.post("", response_model=JobResponse)
def create_job(payload: JobCreate, db: Session = Depends(get_db)):
    """Create a new job with title and job description."""
    job = Job(title=payload.title, description=payload.description)
    db.add(job)
    db.commit()
    db.refresh(job)
    return _enrich_job(job, db)


@router.get("", response_model=List[JobListItem])
def list_jobs(db: Session = Depends(get_db)):
    """List all jobs with resume counts and average scores."""
    jobs = db.query(Job).order_by(Job.created_at.desc()).all()
    return [_enrich_job(j, db) for j in jobs]


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    """Get a single job by ID."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return _enrich_job(job, db)


@router.delete("/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db)):
    """Delete a job and all its resumes."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return {"message": "Job deleted successfully"}


def _enrich_job(job: Job, db: Session) -> dict:
    """Add computed fields: resume_count, avg_score."""
    resumes = db.query(Resume).filter(Resume.job_id == job.id).all()
    scored = [r for r in resumes if r.score is not None]
    avg_score = round(sum(r.score for r in scored) / len(scored), 1) if scored else None

    return {
        "id": job.id,
        "title": job.title,
        "description": job.description,
        "created_at": job.created_at,
        "resume_count": len(resumes),
        "avg_score": avg_score,
    }
