from sqlalchemy import Column, Integer, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    resumes = relationship("Resume", back_populates="job", cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    filename = Column(String(255), nullable=False)
    raw_text = Column(Text, nullable=True)

    # Extracted structured data (stored as JSON strings)
    skills = Column(Text, nullable=True)        # JSON array
    experience = Column(Text, nullable=True)    # JSON array
    education = Column(Text, nullable=True)     # JSON array
    total_years = Column(Float, nullable=True)

    # Scoring
    score = Column(Float, nullable=True)
    justification = Column(Text, nullable=True)
    strengths = Column(Text, nullable=True)     # JSON array
    gaps = Column(Text, nullable=True)          # JSON array

    status = Column(String(50), default="pending")  # pending | processing | done | failed
    error_message = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    job = relationship("Job", back_populates="resumes")
