from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse, StreamingResponse
from typing import Optional
import io
from services.parser import extract_text_from_pdf, validate_resume_text
from services.llm import call_nim_api, call_nim_api_remake
from services.pdf_generator import create_resume_pdf
from models.schemas import AnalyzeResponse, RemakeRequest, RemakeResponse, ErrorResponse

router = APIRouter()

VALID_PERSONAS = ["startup_founder", "faang_recruiter", "indian_it_manager"]


@router.post("/analyze")
async def analyze_resume(
    resume_text: Optional[str] = Form(None),
    resume_file: Optional[UploadFile] = File(None),
    job_description: str = Form(...),
    persona: str = Form(...)
):
    """Analyze resume against job description with specified persona."""

    # Validate persona
    if persona not in VALID_PERSONAS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid persona. Must be one of: {', '.join(VALID_PERSONAS)}"
        )

    # Get resume text from either text input or file
    text = resume_text
    extracted_from_file = None
    if resume_file:
        if resume_file.content_type != "application/pdf":
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        content = await resume_file.read()
        text = extract_text_from_pdf(content)
        extracted_from_file = text  # Store for use in remake feature

    if not text or not text.strip():
        raise HTTPException(
            status_code=400,
            detail="Resume content is required (either text or PDF file)"
        )

    # Validate resume content
    if not validate_resume_text(text):
        raise HTTPException(
            status_code=400,
            detail="Resume content is too short or unreadable"
        )

    if not job_description or not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description is required"
        )

    # Call LLM API
    try:
        result = call_nim_api(text, job_description.strip(), persona)
        result["persona"] = persona
        result["extracted_resume_text"] = text  # Return for use in remake feature
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


VALID_TEMPLATES = ["chronological", "functional", "combination", "ats_optimized", "executive"]


@router.post("/remake", response_model=RemakeResponse)
async def remake_resume(body: RemakeRequest):
    """
    Remake (fully rewrite) the resume using the analysis results as guidance.
    This is a user-triggered action — not automated.
    """
    if body.persona not in VALID_PERSONAS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid persona. Must be one of: {', '.join(VALID_PERSONAS)}"
        )

    if not body.resume_text or not body.resume_text.strip():
        raise HTTPException(status_code=400, detail="resume_text is required for remake")

    if not body.job_description or not body.job_description.strip():
        raise HTTPException(status_code=400, detail="job_description is required for remake")

    if not body.analysis:
        raise HTTPException(status_code=400, detail="analysis result is required for remake")

    # Validate template
    template = body.template or "ats_optimized"
    if template not in VALID_TEMPLATES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid template. Must be one of: {', '.join(VALID_TEMPLATES)}"
        )

    try:
        remade = call_nim_api_remake(
            body.resume_text,
            body.job_description.strip(),
            body.persona,
            body.analysis,
            template
        )
        return {"remade_resume": remade}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Remake failed: {str(e)}")


@router.post("/remake/pdf")
async def remake_resume_pdf(body: RemakeRequest):
    """
    Remake resume and return as PDF file.
    Generates a professionally formatted PDF optimized for ATS.
    """
    if body.persona not in VALID_PERSONAS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid persona. Must be one of: {', '.join(VALID_PERSONAS)}"
        )

    if not body.resume_text or not body.resume_text.strip():
        raise HTTPException(status_code=400, detail="resume_text is required for remake")

    if not body.job_description or not body.job_description.strip():
        raise HTTPException(status_code=400, detail="job_description is required for remake")

    if not body.analysis:
        raise HTTPException(status_code=400, detail="analysis result is required for remake")

    # Validate and get template (for resume content format)
    content_template = body.template or "ats_optimized"
    if content_template not in VALID_TEMPLATES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid template. Must be one of: {', '.join(VALID_TEMPLATES)}"
        )

    # Get PDF style template (default to modern if not specified)
    pdf_style = getattr(body, 'pdf_style', None) or 'modern'

    try:
        # Generate the remade resume text with selected template
        remade = call_nim_api_remake(
            body.resume_text,
            body.job_description.strip(),
            body.persona,
            body.analysis,
            content_template
        )

        # Generate PDF from the remade text
        pdf_bytes = create_resume_pdf(remade, template=pdf_style)

        # Return as streaming PDF
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=remade_resume.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")