import os
import json
from dotenv import load_dotenv
from openai import OpenAI
from prompts.personas import PERSONA_PROMPTS

load_dotenv()


def build_user_prompt(resume_text: str, job_description: str) -> str:
    """Build the user prompt with resume and JD for analysis."""
    return f"""Analyze this resume against the job description and provide structured feedback.

RESUME:
{resume_text}

JOB DESCRIPTION:
{job_description}

Analyze every experience bullet point and select the most impactful ones (max 10) for the bullet_rewrites array.

Provide your response as a JSON object with this exact structure:
{{
    "match_score": <0-100 integer>,
    "overall_verdict": "<2-3 sentence brutal honest summary>",
    "critique": {{
        "strengths": ["<list of strengths>"],
        "weaknesses": ["<list of weaknesses>"],
        "red_flags": ["<list of red flags>"]
    }},
    "section_feedback": {{
        "summary": "<feedback on summary>",
        "experience": "<feedback on experience section>",
        "skills": "<feedback on skills>",
        "education": "<feedback on education>",
        "projects": "<feedback on projects>"
    }},
    "bullet_rewrites": [
        {{
            "original": "<original bullet text>",
            "rewritten": "<improved bullet>",
            "reason": "<one line explanation>"
        }}
    ],
    "keyword_gaps": {{
        "missing_skills": ["<skills from JD missing in resume>"],
        "missing_domain_terms": ["<domain-specific terms missing>"],
        "missing_soft_language": ["<soft skills language missing>"]
    }},
    "rewritten_summary": "<fully rewritten professional summary>",
    "top_3_actions": ["<action 1>", "<action 2>", "<action 3>"],
    "hiring_verdict": "<one paragraph with specific requirements>"
}}

Return ONLY the JSON object. No markdown, no explanation."""


def build_remake_prompt(resume_text: str, job_description: str, analysis: dict, template: str = "ats_optimized") -> str:
    """Build the prompt for a full resume remake based on analysis feedback and selected template."""
    weaknesses = "\n".join(f"- {w}" for w in analysis.get("critique", {}).get("weaknesses", []))
    red_flags = "\n".join(f"- {r}" for r in analysis.get("critique", {}).get("red_flags", []))
    top_actions = "\n".join(f"- {a}" for a in analysis.get("top_3_actions", []))
    missing_skills = ", ".join(analysis.get("keyword_gaps", {}).get("missing_skills", []))
    missing_terms = ", ".join(analysis.get("keyword_gaps", {}).get("missing_domain_terms", []))
    soft_language = ", ".join(analysis.get("keyword_gaps", {}).get("missing_soft_language", []))

    bullet_rewrites = ""
    for br in analysis.get("bullet_rewrites", []):
        bullet_rewrites += f"  ORIGINAL: {br.get('original', '')}\n  IMPROVED: {br.get('rewritten', '')}\n\n"

    # Get template configuration
    template_config = RESUME_TEMPLATES.get(template, RESUME_TEMPLATES["ats_optimized"])
    format_guidance = template_config["format_guidance"]
    section_order = template_config["section_order"]

    # Build section order string
    section_headers = {
        "summary": "SUMMARY",
        "experience": "EXPERIENCE",
        "skills": "SKILLS",
        "education": "EDUCATION",
        "projects": "PROJECTS",
    }
    section_order_str = " -> ".join([section_headers[s] for s in section_order if s in section_headers])

    return f"""You are an expert resume writer. Rewrite this resume for the {template_config['name']} template format.

ORIGINAL RESUME:
{resume_text}

TARGET JOB DESCRIPTION:
{job_description}

TEMPLATE: {template_config['name']}
TEMPLATE DESCRIPTION: {template_config['description']}
FORMAT GUIDANCE: {format_guidance}

STRICT RULES - YOU MUST FOLLOW THESE:
1. ONLY use information from the ORIGINAL RESUME - do NOT add any new job titles, companies, projects, skills, or achievements
2. Do NOT invent metrics, numbers, or accomplishments that were not in the original
3. Do NOT create new bullet points describing things you never did
4. If the original resume doesn't mention something, do NOT add it
5. Only REWRITE and IMPROVE the existing content - do not add new content
6. Keep all job titles, company names, and dates exactly as they appear in the original
7. Use simple dashes (-) for bullets, not special characters

CRITICAL FEEDBACK TO APPLY (only improve what's already there):

Weaknesses to fix:
{weaknesses}

Red flags to address:
{red_flags}

Top priority actions:
{top_actions}

Missing keywords to weave in (only add keywords, not new achievements):
- Technical Skills: {missing_skills}
- Domain Terms: {missing_terms}
- Soft Skills Language: {soft_language}

Rewritten bullet examples (use this style - action verb + metric + outcome):
{bullet_rewrites}

Rewritten summary to use:
{analysis.get('rewritten_summary', '')}

TEMPLATE-SPECIFIC OUTPUT INSTRUCTIONS:
- Section Order (follow this exact order): {section_order_str}
- {format_guidance}
- Experience bullets: Start with strong action verbs (Led, Built, Implemented, Reduced, Increased, Created, Designed, Developed)
- Keep existing metrics from original - do not invent new ones
- Use simple dash (-) bullets only, one line each
- Put the most relevant experience first
- Skills section: Only list skills from the original resume plus: {missing_skills}
- No tables, no text boxes, no images, no special characters
- Plain text format that will parse cleanly into ATS
- Output ONLY the rewritten resume text - clean plain text ready for PDF conversion

The goal is to create a professional resume optimized for the {template_config['name']} format while achieving the highest ATS score possible."""


def call_nim_api(resume_text: str, job_description: str, persona: str) -> dict:
    """Call NVIDIA NIM API with the resume and JD."""
    client = OpenAI(
        base_url="https://integrate.api.nvidia.com/v1",
        api_key=os.getenv("NVIDIA_API_KEY")
    )

    system_prompt = PERSONA_PROMPTS.get(persona, PERSONA_PROMPTS["startup_founder"])
    user_prompt = build_user_prompt(resume_text, job_description)

    response = client.chat.completions.create(
        model="qwen/qwen3-coder-480b-a35b-instruct",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        temperature=0.7,
        max_tokens=4000
    )

    content = response.choices[0].message.content.strip()

    # Find JSON object boundaries
    start = content.find('{')
    if start != -1:
        depth = 0
        for i, char in enumerate(content[start:]):
            if char == '{':
                depth += 1
            elif char == '}':
                depth -= 1
            if depth == 0:
                content = content[start:i+1]
                break

    # Remove markdown fences if present
    content = content.replace("```json", "").replace("```", "").strip()

    return json.loads(content)


# Template configurations for different resume formats
RESUME_TEMPLATES = {
    "chronological": {
        "name": "Chronological",
        "description": "Standard work history format - most recent experience first",
        "section_order": ["summary", "experience", "skills", "education", "projects"],
        "format_guidance": "List work experience in reverse chronological order with company name, dates, and bullet points for each role.",
    },
    "functional": {
        "name": "Functional",
        "description": "Skills-focused format - group experience by skill areas",
        "section_order": ["summary", "skills", "experience", "education", "projects"],
        "format_guidance": "Group skills into categories (Leadership, Technical, Communication) and show how you applied each skill across multiple roles.",
    },
    "combination": {
        "name": "Combination",
        "description": "Hybrid format - skills summary + detailed work history",
        "section_order": ["summary", "skills", "experience", "education", "projects"],
        "format_guidance": "Start with a skills summary section, then provide detailed work history. Show both what you can do and where you've done it.",
    },
    "ats_optimized": {
        "name": "ATS-Optimized",
        "description": "Maximum keyword density for applicant tracking systems",
        "section_order": ["summary", "experience", "skills", "education", "projects"],
        "format_guidance": "Use exact keywords from job description. Standard section headers. Simple bullet points. No tables, columns, or special formatting.",
    },
    "executive": {
        "name": "Executive",
        "description": "Senior-level format with achievement emphasis",
        "section_order": ["summary", "experience", "skills", "education", "projects"],
        "format_guidance": "Lead with impact statements and quantifiable achievements. Use bold leadership language. Emphasize strategic contributions and team scale.",
    },
}


def call_nim_api_remake(resume_text: str, job_description: str, persona: str, analysis: dict, template: str = "ats_optimized") -> str:
    """Call NVIDIA NIM API to produce a fully remade resume."""
    client = OpenAI(
        base_url="https://integrate.api.nvidia.com/v1",
        api_key=os.getenv("NVIDIA_API_KEY")
    )

    system_prompt = (
        PERSONA_PROMPTS.get(persona, PERSONA_PROMPTS["startup_founder"])
        + "\nYou are now rewriting the full resume. Output ONLY the rewritten resume text. No JSON, no markdown, no commentary."
    )
    user_prompt = build_remake_prompt(resume_text, job_description, analysis, template)

    response = client.chat.completions.create(
        model="qwen/qwen3-coder-480b-a35b-instruct",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        temperature=0.6,
        max_tokens=4000
    )

    return response.choices[0].message.content.strip()