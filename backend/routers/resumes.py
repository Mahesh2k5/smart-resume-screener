import json
import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models import Job, Resume
from schemas import ResumeResponse, StatsResponse
from services.parser import parse_resume_file
from services.llm import extract_resume_data, score_resume_against_jd

router = APIRouter(prefix="/api", tags=["Resumes"])
logger = logging.getLogger(__name__)


@router.post("/jobs/{job_id}/upload", response_model=List[ResumeResponse])
async def upload_resumes(
    job_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload one or more resumes (PDF or TXT) for a given job.
    Parses, extracts structured data, and scores each resume against the JD.
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    results = []

    for file in files:
        resume = Resume(
            job_id=job_id,
            filename=file.filename,
            status="processing"
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)

        try:
            # Step 1: Read file bytes
            file_bytes = await file.read()

            # Step 2: Parse text from PDF/TXT
            raw_text = parse_resume_file(file.filename, file_bytes)
            resume.raw_text = raw_text

            # Step 3: LLM — extract structured data
            extracted = extract_resume_data(raw_text)
            resume.skills = json.dumps(extracted.get("skills", []))
            resume.experience = json.dumps(extracted.get("experience", []))
            resume.education = json.dumps(extracted.get("education", []))
            resume.total_years = float(extracted.get("total_years_experience", 0) or 0)

            # Step 4: LLM — score against JD
            scoring = score_resume_against_jd(job.description, extracted, raw_text)
            resume.score = scoring.get("score")
            resume.justification = scoring.get("justification")
            resume.strengths = json.dumps(scoring.get("strengths", []))
            resume.gaps = json.dumps(scoring.get("gaps", []))

            resume.status = "done"
            logger.info(f"Processed resume '{file.filename}' — score: {resume.score}")

        except Exception as e:
            logger.error(f"Failed to process '{file.filename}': {e}")
            resume.status = "failed"
            resume.error_message = str(e)

        db.commit()
        db.refresh(resume)
        results.append(_serialize_resume(resume))

    return results


@router.get("/jobs/{job_id}/candidates", response_model=List[ResumeResponse])
def get_candidates(job_id: int, db: Session = Depends(get_db)):
    """Get all resumes for a job, sorted by score descending."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    resumes = (
        db.query(Resume)
        .filter(Resume.job_id == job_id)
        .order_by(Resume.score.desc().nulls_last())
        .all()
    )
    return [_serialize_resume(r) for r in resumes]


@router.get("/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    """Dashboard statistics: totals and score aggregates."""
    total_jobs = db.query(Job).count()
    total_resumes = db.query(Resume).count()

    scored_resumes = db.query(Resume).filter(
        Resume.score.isnot(None),
        Resume.status == "done"
    ).all()

    scores = [r.score for r in scored_resumes]
    avg_score = round(sum(scores) / len(scores), 1) if scores else None
    top_score = round(max(scores), 1) if scores else None

    return {
        "total_jobs": total_jobs,
        "total_resumes": total_resumes,
        "avg_score": avg_score,
        "top_score": top_score,
    }


def _serialize_resume(r: Resume) -> dict:
    """Convert ORM Resume to dict, parsing JSON fields back to lists."""
    def safe_json(val):
        if val is None:
            return []
        try:
            return json.loads(val)
        except Exception:
            return []

    return {
        "id": r.id,
        "job_id": r.job_id,
        "filename": r.filename,
        "skills": safe_json(r.skills),
        "experience": safe_json(r.experience),
        "education": safe_json(r.education),
        "total_years": r.total_years,
        "score": r.score,
        "justification": r.justification,
        "strengths": safe_json(r.strengths),
        "gaps": safe_json(r.gaps),
        "status": r.status,
        "error_message": r.error_message,
        "created_at": r.created_at,
    }
