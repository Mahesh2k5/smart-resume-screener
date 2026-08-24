import os
import json
import logging
import re
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

# Lazy Gemini initialization — configured on first call
_model = None

def _get_model():
    global _model
    if _model is None:
        load_dotenv(override=True)
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise EnvironmentError(
                "GEMINI_API_KEY not set. Create backend/.env with: GEMINI_API_KEY=your_key_here"
            )
        genai.configure(api_key=api_key)
        _model = genai.GenerativeModel("gemini-3.6-flash")
    return _model


def _clean_json_response(text: str) -> str:
    """Strip markdown fences if Gemini wraps JSON in ```json ... ```"""
    text = text.strip()
    match = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
    if match:
        text = match.group(1)
    return text.strip()


def extract_resume_data(resume_text: str) -> dict:
    """
    Prompt 1: Extract structured information from raw resume text.
    Returns dict with skills, experience, education, total_years_experience.
    """
    prompt = f"""You are an expert resume parser. Extract structured information from the following resume text.

Return a JSON object with EXACTLY these keys:
- "skills": array of strings (technical and soft skills)
- "experience": array of objects with keys: "title", "company", "duration", "description"
- "education": array of objects with keys: "degree", "institution", "year"
- "total_years_experience": number (estimate total years of professional experience)

Resume:
\"\"\"
{resume_text[:6000]}
\"\"\"

Return ONLY valid JSON. No markdown, no explanation, no extra text."""

    try:
        response = _get_model().generate_content(prompt)
        raw = _clean_json_response(response.text)
        data = json.loads(raw)
        return data
    except json.JSONDecodeError as e:
        logger.error(f"JSON decode error in extract_resume_data: {e}\nRaw: {response.text[:500]}")
        # Return safe fallback
        return {
            "skills": [],
            "experience": [],
            "education": [],
            "total_years_experience": 0
        }
    except Exception as e:
        logger.error(f"Gemini extract error: {e}")
        raise


def score_resume_against_jd(job_description: str, extracted_data: dict, resume_text: str) -> dict:
    """
    Prompt 2: Score resume against job description (1–10) with justification.
    Returns dict with score, justification, strengths, gaps.
    """
    # Build a compact summary of the candidate for the prompt
    skills_str = ", ".join(extracted_data.get("skills", [])[:30]) or "Not specified"
    total_years = extracted_data.get("total_years_experience", "Unknown")

    experience_summary = []
    for exp in extracted_data.get("experience", [])[:4]:
        title = exp.get("title", "")
        company = exp.get("company", "")
        duration = exp.get("duration", "")
        experience_summary.append(f"- {title} at {company} ({duration})")
    experience_str = "\n".join(experience_summary) or "Not specified"

    education_summary = []
    for edu in extracted_data.get("education", [])[:3]:
        degree = edu.get("degree", "")
        institution = edu.get("institution", "")
        year = edu.get("year", "")
        education_summary.append(f"- {degree} from {institution} ({year})")
    education_str = "\n".join(education_summary) or "Not specified"

    prompt = f"""You are an expert technical recruiter with 15+ years of experience.

Carefully compare the candidate's profile against the job description and evaluate the fit.

Job Description:
\"\"\"
{job_description[:3000]}
\"\"\"

Candidate Profile:
- Total Experience: {total_years} years
- Skills: {skills_str}
- Work Experience:
{experience_str}
- Education:
{education_str}

Evaluate strictly and return a JSON object with EXACTLY these keys:
- "score": number from 1 to 10 (10 = perfect match, 1 = completely unrelated)
- "justification": string of 2-3 sentences explaining the overall score
- "strengths": array of 2-3 strings (key matching points between candidate and JD)
- "gaps": array of 1-3 strings (skills or experience gaps)

Scoring guide:
- 8-10: Excellent match, candidate clearly meets most requirements
- 5-7: Moderate match, some relevant experience but notable gaps
- 1-4: Poor match, significant misalignment

Return ONLY valid JSON. No markdown, no explanation, no extra text."""

    try:
        response = _get_model().generate_content(prompt)
        raw = _clean_json_response(response.text)
        data = json.loads(raw)

        # Validate score range
        score = float(data.get("score", 5))
        data["score"] = max(1.0, min(10.0, score))
        return data

    except json.JSONDecodeError as e:
        logger.error(f"JSON decode error in score_resume_against_jd: {e}\nRaw: {response.text[:500]}")
        return {
            "score": 5.0,
            "justification": "Unable to generate detailed analysis. Score is estimated.",
            "strengths": [],
            "gaps": []
        }
    except Exception as e:
        logger.error(f"Gemini scoring error: {e}")
        raise
