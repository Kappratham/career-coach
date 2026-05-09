from pydantic import BaseModel
from typing import Optional, List, Dict, Any


class Critique(BaseModel):
    strengths: List[str]
    weaknesses: List[str]
    red_flags: List[str]


class SectionFeedback(BaseModel):
    summary: str
    experience: str
    skills: str
    education: str
    projects: str


class BulletRewrite(BaseModel):
    original: str
    rewritten: str
    reason: str


class KeywordGaps(BaseModel):
    missing_skills: List[str]
    missing_domain_terms: List[str]
    missing_soft_language: List[str]


class AnalyzeResponse(BaseModel):
    persona: str
    match_score: int
    overall_verdict: str
    critique: Critique
    section_feedback: SectionFeedback
    bullet_rewrites: List[BulletRewrite]
    keyword_gaps: KeywordGaps
    rewritten_summary: str
    top_3_actions: List[str]
    hiring_verdict: str


class RemakeRequest(BaseModel):
    resume_text: str
    job_description: str
    persona: str
    analysis: Dict[str, Any]
    template: Optional[str] = "modern"


class RemakeResponse(BaseModel):
    remade_resume: str


class ErrorResponse(BaseModel):
    error: str
    message: str