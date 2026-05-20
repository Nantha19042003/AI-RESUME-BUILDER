from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import openai, os, json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

openai.api_key = os.getenv("OPENAI_API_KEY")
if not openai.api_key:
    raise RuntimeError("OPENAI_API_KEY environment variable not set")

class Resume(BaseModel):
    personalInfo: dict
    summary: str
    experience: list
    education: list
    skills: list

class OptimizeRequest(BaseModel):
    resume: Resume
    jobDescription: str

class BulletRequest(BaseModel):
    bullet: str
    jobDescription: str = ""

class ScoreRequest(BaseModel):
    resume: Resume
    jobDescription: str

def build_resume_text(resume: Resume) -> str:
    parts = []
    pi = resume.personalInfo
    parts.append(f"Name: {pi.get('name','')}")
    parts.append(f"Summary: {resume.summary}")
    for exp in resume.experience:
        parts.append(f"{exp.get('position','')} at {exp.get('company','')}: {'; '.join(exp.get('bullets',[]))}")
    parts.append("Skills: " + ", ".join(resume.skills))
    return "\n".join(parts)

@app.post("/api/optimize")
async def optimize_resume(req: OptimizeRequest):
    resume_text = build_resume_text(req.resume)
    prompt = f"""
You are an expert resume writer. Given the candidate's current resume and a job description,
suggest specific improvements to make the resume more compelling and ATS‑friendly.

Current resume:
{resume_text}

Job description:
{req.jobDescription}

Return a JSON object with these fields (no extra text):
- "newSummary": an improved professional summary tailored to the job.
- "improvements": a list of concrete suggestions (e.g., "Add missing skill X", "Quantify achievement in Y").
- "missingKeywords": a list of important keywords from the job description not present in the resume.
"""
    try:
        response = openai.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
        )
        content = response.choices[0].message.content
        return json.loads(content)
    except Exception as e:
        raise HTTPException(500, f"OpenAI error: {str(e)}")

@app.post("/api/improve-bullet")
async def improve_bullet(req: BulletRequest):
    prompt = f"Rewrite this resume bullet point to be more impactful and results-oriented. Use strong action verbs and quantify where possible. Context: {req.jobDescription or 'general'}\nBullet: {req.bullet}\nImproved bullet:"
    try:
        response = openai.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=150,
        )
        return {"improved": response.choices[0].message.content.strip()}
    except Exception as e:
        raise HTTPException(500, f"OpenAI error: {str(e)}")

@app.post("/api/score")
async def score_resume(req: ScoreRequest):
    resume_text = build_resume_text(req.resume)
    prompt = f"""
Act as an ATS scanner. Score the resume against the job description from 0 to 100.
Return a JSON object: {{"score": number, "missingKeywords": [string], "strengths": [string], "weaknesses": [string]}}

Resume:
{resume_text}

Job description:
{req.jobDescription}
"""
    try:
        response = openai.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
        )
        content = response.choices[0].message.content
        return json.loads(content)
    except Exception as e:
        raise HTTPException(500, f"OpenAI error: {str(e)}")

handler = app
