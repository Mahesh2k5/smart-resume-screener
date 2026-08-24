# Smart Resume Screener ⚡

AI-powered resume screening using **Google Gemini**. Upload resumes, paste a job description, and get ranked candidates with justifications — automatically.

---

## Architecture

```
smart-resume-screener/
├── backend/          # Python FastAPI
│   ├── main.py
│   ├── database.py   # SQLAlchemy + SQLite
│   ├── models.py
│   ├── schemas.py
│   ├── routers/
│   │   ├── jobs.py
│   │   └── resumes.py
│   └── services/
│       ├── parser.py   # pdfplumber PDF extraction
│       └── llm.py      # Gemini prompts
│
└── frontend/         # React + Vite
    └── src/
        ├── pages/    # Dashboard, NewJob, Results
        ├── components/
        └── api/
```

## LLM Prompts

### Prompt 1 — Extract Structured Data
Extracts structured JSON (skills, experience, education, total years) from raw resume text.

```
You are an expert resume parser. Extract structured information from the following resume text.

Return a JSON object with EXACTLY these keys:
- "skills": array of strings (technical and soft skills)
- "experience": array of objects with keys: "title", "company", "duration", "description"
- "education": array of objects with keys: "degree", "institution", "year"
- "total_years_experience": number

Resume: """..."""

Return ONLY valid JSON. No markdown, no explanation.
```

### Prompt 2 — Score Against JD
Scores candidate fit 1–10 with strengths, gaps, and justification.

```
You are an expert technical recruiter with 15+ years of experience.

Carefully compare the candidate's profile against the job description and evaluate the fit.

Job Description: """..."""
Candidate Profile: (skills, experience, education)

Return a JSON object with:
- "score": number 1-10
- "justification": 2-3 sentences
- "strengths": array of 2-3 matching points
- "gaps": array of 1-3 missing skills

Return ONLY valid JSON.
```

---

## Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env and add your Gemini API key

uvicorn main:app --reload
```

API runs at http://localhost:8000  
Swagger docs at http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173

---

## Get a Free Gemini API Key

1. Go to https://aistudio.google.com/
2. Click **Get API Key** → **Create API key**
3. Copy key into `backend/.env`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Vanilla CSS |
| Backend | Python + FastAPI |
| PDF Parsing | pdfplumber |
| LLM | Google Gemini 1.5 Flash |
| Database | SQLite + SQLAlchemy |
