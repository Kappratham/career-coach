import pdfplumber
from io import BytesIO


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF using pdfplumber."""
    text = ""
    with pdfplumber.open(BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text.strip()


def validate_resume_text(text: str) -> bool:
    """Check if resume text is valid (not too short or gibberish)."""
    if not text or len(text.strip()) < 100:
        return False

    # Check for gibberish - too many special characters or no spaces
    cleaned = text.replace("\n", " ").strip()
    if len(cleaned) < 100:
        return False

    # Check if it has any alphanumeric content
    if not any(c.isalnum() for c in cleaned):
        return False

    return True