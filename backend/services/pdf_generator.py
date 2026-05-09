from fpdf import FPDF
import re


# Color schemes for different templates
class TemplateColors:
    MODERN = {
        'primary': (249, 115, 22),     # Orange
        'secondary': (107, 114, 128), # Gray
        'text': (31, 41, 55),          # Dark gray
        'light': (249, 250, 251),      # Light gray
    }

    CLASSIC = {
        'primary': (31, 41, 55),       # Dark gray
        'secondary': (107, 114, 128),  # Gray
        'text': (31, 41, 55),
        'light': (243, 244, 246),
    }

    CREATIVE = {
        'primary': (139, 92, 246),     # Purple
        'secondary': (236, 72, 153),    # Pink
        'text': (31, 41, 55),
        'light': (253, 244, 255),
    }

    MINIMAL = {
        'primary': (0, 0, 0),          # Black
        'secondary': (100, 100, 100),   # Medium gray
        'text': (33, 33, 33),
        'light': (255, 255, 255),
    }

    CORPORATE = {
        'primary': (0, 82, 147),       # Navy blue
        'secondary': (100, 116, 139),  # Slate
        'text': (30, 41, 59),
        'light': (248, 250, 252),
    }


def create_resume_pdf(resume_text: str, template: str = "modern") -> bytes:
    """Generate a professionally formatted PDF with selected template."""

    templates = {
        "modern": ModernTemplate,
        "classic": ClassicTemplate,
        "creative": CreativeTemplate,
        "minimal": MinimalTemplate,
        "corporate": CorporateTemplate,
    }

    template_class = templates.get(template, ModernTemplate)
    pdf = template_class()
    pdf.add_page()

    # Parse and populate content
    sections = parse_sections(resume_text)
    pdf.render_sections(sections)

    return bytes(pdf.output(dest="S"))


def parse_sections(resume_text: str) -> dict:
    """Parse resume text into structured sections."""
    sections = {
        "summary": [],
        "experience": [],
        "skills": [],
        "education": [],
        "projects": [],
    }

    current_section = None
    lines = resume_text.split("\n")

    section_keywords = {
        "summary": ["summary", "objective", "profile", "about"],
        "experience": ["experience", "work experience", "employment", "work history", "professional experience"],
        "skills": ["skills", "technical skills", "core competencies", "technologies"],
        "education": ["education", "academic", "qualifications"],
        "projects": ["projects", "achievements", "portfolio"],
    }

    for line in lines:
        line = line.strip()
        if not line:
            continue

        lower_line = line.lower()

        # Check if this is a section header
        detected_section = None
        for section_name, keywords in section_keywords.items():
            if lower_line in keywords or (lower_line.isupper() and any(k in lower_line for k in keywords)):
                detected_section = section_name
                break

        if detected_section:
            current_section = detected_section
            continue

        if current_section and line:
            sections[current_section].append(line)

    return sections


def clean_text(text: str) -> str:
    """Clean text for PDF compatibility."""
    if not text:
        return ""

    # Replace bullets - comprehensive list
    bullet_replacements = {
        "•": "-",
        "‣": "-",
        "⁃": "-",
        "∙": "-",
        "●": "-",
        "○": "-",
        "▪": "-",
        "✓": "-",
        "✔": "-",
        "✦": "-",
        "◆": "-",
        "■": "-",
        "□": "-",
        "►": "-",
        "▼": "-",
        "◦": "-",
        "∘": "-",
        "∙": "-",
        "💡": "",
        "📋": "",
    }
    for bullet, replacement in bullet_replacements.items():
        text = text.replace(bullet, replacement)

    # Clean quotes
    text = text.replace("'", "'").replace("'", "'")
    text = text.replace(""", '"').replace(""", '"')
    text = text.replace("–", "-").replace("—", "-")

    # Remove all non-ASCII characters
    cleaned = ""
    for char in text:
        if ord(char) < 128:
            cleaned += char
        else:
            cleaned += " "

    # Remove multiple spaces
    while "  " in cleaned:
        cleaned = cleaned.replace("  ", " ")

    return cleaned.strip()


class BaseResumePDF(FPDF):
    """Base class for all resume templates."""

    def __init__(self):
        super().__init__()
        self.set_auto_page_break(auto=True, margin=15)
        self.sections = {}

    def header(self):
        pass

    def footer(self):
        pass

    def rgb_color(self, rgb_tuple):
        """Convert RGB tuple to fpdf color."""
        return self.rgb(rgb_tuple[0] * 65536 + rgb_tuple[1] * 256 + rgb_tuple[2])

    def safe_cell(self, *args, **kwargs):
        """Safe cell that cleans text before writing."""
        # Get the text argument and clean it
        if args:
            text = str(args[0]) if args[0] else ""
            args = (clean_text(text),) + args[1:]
        return super().cell(*args, **kwargs)

    def multi_cell(self, *args, **kwargs):
        """Override multi_cell to reset X position after each call."""
        result = super().multi_cell(*args, **kwargs)
        self.set_x(self.l_margin)
        return result

    def render_sections(self, sections):
        """Render all sections - override in subclasses."""
        pass


class ModernTemplate(BaseResumePDF):
    """Modern template with orange accents and clean design."""

    def __init__(self):
        super().__init__()
        self.colors = TemplateColors.MODERN

    def add_name_header(self, name_lines):
        """Add name and title header."""
        self.set_font("Helvetica", "B", 24)
        self.set_text_color(*self.colors['primary'])
        self.cell(0, 12, name_lines[0] if name_lines else "Your Name", ln=True, align="C")

        if len(name_lines) > 1:
            self.set_font("Helvetica", "", 12)
            self.set_text_color(*self.colors['secondary'])
            self.cell(0, 8, name_lines[1], ln=True, align="C")

        self.ln(3)

    def add_section_header(self, title):
        """Add styled section header."""
        self.set_font("Helvetica", "B", 12)
        self.set_text_color(*self.colors['primary'])
        self.cell(0, 8, title.upper(), ln=True)

        # Orange underline
        self.set_draw_color(*self.colors['primary'])
        self.set_line_width(1)
        self.line(10, self.get_y(), 60, self.get_y())
        self.ln(4)

    def render_sections(self, sections):
        self.set_left_margin(15)
        self.set_right_margin(15)

        # Try to extract name from summary or first content
        name = "Professional Resume"
        name_lines = []

        if sections.get("summary") and sections["summary"]:
            first_line = sections["summary"][0]
            if len(first_line) < 40:
                name = first_line
                sections["summary"] = sections["summary"][1:]
                name_lines = [name]
            else:
                name_lines = ["Professional Resume"]

        # Header
        self.set_fill_color(*self.colors['light'])
        self.rect(0, 0, 210, 45, "F")

        self.set_y(15)
        self.add_name_header(name_lines)

        # Contact info line
        self.set_font("Helvetica", "", 9)
        self.set_text_color(*self.colors['secondary'])
        self.cell(0, 6, "Downloaded from Career Coach", ln=True, align="C")

        self.ln(10)

        # Sections
        if sections.get("summary"):
            self.add_section_header("Profile")
            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["summary"][:3]:
                self.multi_cell(0, 5, clean_text(line))
            self.ln(4)

        if sections.get("experience"):
            self.add_section_header("Experience")
            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["experience"][:8]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(4)

        if sections.get("skills"):
            self.add_section_header("Skills")
            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])

            skills_text = ", ".join(sections["skills"][:15])
            self.multi_cell(0, 5, clean_text(skills_text))
            self.ln(4)

        if sections.get("education"):
            self.add_section_header("Education")
            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["education"][:4]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(4)

        if sections.get("projects"):
            self.add_section_header("Projects")
            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["projects"][:4]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(4)


class ClassicTemplate(BaseResumePDF):
    """Classic template with elegant dark styling."""

    def __init__(self):
        super().__init__()
        self.colors = TemplateColors.CLASSIC

    def render_sections(self, sections):
        self.set_left_margin(20)
        self.set_right_margin(20)

        # Name header
        name = "Professional Resume"
        if sections.get("summary") and sections["summary"]:
            name = sections["summary"][0][:30]
            if len(sections["summary"]) > 1:
                sections["summary"] = sections["summary"][1:]

        self.set_font("Times", "B", 22)
        self.set_text_color(*self.colors['primary'])
        self.cell(0, 12, name, ln=True, align="C")

        # Decorative line
        self.set_draw_color(*self.colors['primary'])
        self.set_line_width(0.5)
        self.line(60, self.get_y(), 150, self.get_y())
        self.ln(8)

        if sections.get("summary"):
            self.set_font("Times", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 6, "PROFESSIONAL SUMMARY", ln=True)
            self.set_font("Times", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["summary"][:3]:
                self.multi_cell(0, 5, clean_text(line))
            self.ln(5)

        if sections.get("experience"):
            self.set_font("Times", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 6, "WORK EXPERIENCE", ln=True)
            self.set_font("Times", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["experience"][:8]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(5)

        if sections.get("skills"):
            self.set_font("Times", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 6, "SKILLS", ln=True)
            self.set_font("Times", "", 10)
            self.set_text_color(*self.colors['text'])
            skills_text = " • ".join(sections["skills"][:15])
            self.multi_cell(0, 5, clean_text(skills_text))
            self.ln(5)

        if sections.get("education"):
            self.set_font("Times", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 6, "EDUCATION", ln=True)
            self.set_font("Times", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["education"][:4]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(5)


class CreativeTemplate(BaseResumePDF):
    """Creative template with purple accents."""

    def __init__(self):
        super().__init__()
        self.colors = TemplateColors.CREATIVE

    def render_sections(self, sections):
        self.set_left_margin(15)
        self.set_right_margin(15)

        # Purple sidebar
        self.set_fill_color(*self.colors['primary'])
        self.rect(0, 0, 70, 297, "F")

        # Name in sidebar
        self.set_y(20)
        name = "Resume"
        if sections.get("summary") and sections["summary"]:
            name = sections["summary"][0][:20]
            if len(sections["summary"]) > 1:
                sections["summary"] = sections["summary"][1:]

        self.set_font("Helvetica", "B", 20)
        self.set_text_color(255, 255, 255)
        self.cell(0, 10, name, ln=True, align="C")

        self.set_font("Helvetica", "", 9)
        self.set_text_color(240, 240, 240)
        self.cell(0, 5, "Career Coach", ln=True, align="C")

        self.ln(30)

        # Skills in sidebar
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(255, 255, 255)
        self.cell(0, 6, "SKILLS", ln=True, align="C")

        self.set_font("Helvetica", "", 9)
        self.set_text_color(240, 240, 240)
        if sections.get("skills"):
            for skill in sections["skills"][:10]:
                self.cell(0, 4, clean_text(skill), ln=True, align="C")
        self.ln(10)

        # Education in sidebar
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(255, 255, 255)
        self.cell(0, 6, "EDUCATION", ln=True, align="C")

        self.set_font("Helvetica", "", 9)
        self.set_text_color(240, 240, 240)
        if sections.get("education"):
            for edu in sections["education"][:3]:
                self.multi_cell(60, 4, clean_text(edu), align="C")

        # Main content area (right side)
        self.set_left_margin(80)

        self.ln(20)

        # Summary
        if sections.get("summary"):
            self.set_font("Helvetica", "B", 12)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 8, "ABOUT ME", ln=True)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["summary"][:3]:
                self.multi_cell(0, 5, clean_text(line))
            self.ln(6)

        # Experience
        if sections.get("experience"):
            self.set_font("Helvetica", "B", 12)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 8, "EXPERIENCE", ln=True)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["experience"][:8]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(6)

        # Projects
        if sections.get("projects"):
            self.set_font("Helvetica", "B", 12)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 8, "PROJECTS", ln=True)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["projects"][:4]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(6)


class MinimalTemplate(BaseResumePDF):
    """Minimalist black and white template."""

    def __init__(self):
        super().__init__()
        self.colors = TemplateColors.MINIMAL

    def render_sections(self, sections):
        self.set_left_margin(20)
        self.set_right_margin(20)

        # Simple name
        name = "Professional Resume"
        if sections.get("summary") and sections["summary"]:
            name = sections["summary"][0][:30]
            if len(sections["summary"]) > 1:
                sections["summary"] = sections["summary"][1:]

        self.set_font("Helvetica", "B", 20)
        self.set_text_color(0, 0, 0)
        self.cell(0, 12, name, ln=True)
        self.ln(2)

        # Thin line
        self.set_draw_color(0, 0, 0)
        self.set_line_width(0.3)
        self.line(20, self.get_y(), 190, self.get_y())
        self.ln(8)

        if sections.get("summary"):
            self.set_font("Helvetica", "", 10)
            self.set_text_color(50, 50, 50)
            for line in sections["summary"][:3]:
                self.multi_cell(0, 5, clean_text(line))
            self.ln(6)

        if sections.get("experience"):
            self.set_font("Helvetica", "B", 11)
            self.set_text_color(0, 0, 0)
            self.cell(0, 6, "Experience", ln=True)
            self.ln(1)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(50, 50, 50)
            for line in sections["experience"][:8]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(4)

        if sections.get("skills"):
            self.set_font("Helvetica", "B", 11)
            self.set_text_color(0, 0, 0)
            self.cell(0, 6, "Skills", ln=True)
            self.ln(1)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(50, 50, 50)
            skills_text = " / ".join(sections["skills"][:15])
            self.multi_cell(0, 5, clean_text(skills_text))
            self.ln(4)

        if sections.get("education"):
            self.set_font("Helvetica", "B", 11)
            self.set_text_color(0, 0, 0)
            self.cell(0, 6, "Education", ln=True)
            self.ln(1)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(50, 50, 50)
            for line in sections["education"][:4]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(4)


class CorporateTemplate(BaseResumePDF):
    """Corporate template with navy blue accents."""

    def __init__(self):
        super().__init__()
        self.colors = TemplateColors.CORPORATE

    def render_sections(self, sections):
        self.set_left_margin(15)
        self.set_right_margin(15)

        # Header bar
        self.set_fill_color(*self.colors['primary'])
        self.rect(0, 0, 210, 35, "F")

        # Name
        name = "Professional Resume"
        if sections.get("summary") and sections["summary"]:
            name = sections["summary"][0][:25]
            if len(sections["summary"]) > 1:
                sections["summary"] = sections["summary"][1:]

        self.set_y(12)
        self.set_font("Helvetica", "B", 22)
        self.set_text_color(255, 255, 255)
        self.cell(0, 8, name, ln=True, align="C")

        self.set_font("Helvetica", "", 10)
        self.set_text_color(220, 220, 220)
        self.cell(0, 4, "Generated by Career Coach", ln=True, align="C")

        self.ln(12)

        # Summary
        if sections.get("summary"):
            self.set_font("Helvetica", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 7, "SUMMARY", ln=True)
            self.set_line_width(0.5)
            self.line(15, self.get_y(), 45, self.get_y())
            self.ln(3)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["summary"][:3]:
                self.multi_cell(0, 5, clean_text(line))
            self.ln(5)

        # Experience
        if sections.get("experience"):
            self.set_font("Helvetica", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 7, "EXPERIENCE", ln=True)
            self.line(15, self.get_y(), 60, self.get_y())
            self.ln(3)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["experience"][:8]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(5)

        # Skills
        if sections.get("skills"):
            self.set_font("Helvetica", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 7, "SKILLS & EXPERTISE", ln=True)
            self.line(15, self.get_y(), 80, self.get_y())
            self.ln(3)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            skills_text = clean_text(", ".join(sections["skills"][:15]))
            self.multi_cell(0, 5, skills_text)
            self.ln(5)

        # Education
        if sections.get("education"):
            self.set_font("Helvetica", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 7, "EDUCATION", ln=True)
            self.line(15, self.get_y(), 55, self.get_y())
            self.ln(3)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["education"][:4]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(5)

        # Projects
        if sections.get("projects"):
            self.set_font("Helvetica", "B", 11)
            self.set_text_color(*self.colors['primary'])
            self.cell(0, 7, "PROJECTS", ln=True)
            self.line(15, self.get_y(), 50, self.get_y())
            self.ln(3)

            self.set_font("Helvetica", "", 10)
            self.set_text_color(*self.colors['text'])
            for line in sections["projects"][:4]:
                if line.strip():
                    self.multi_cell(0, 5, clean_text(line))
            self.ln(5)