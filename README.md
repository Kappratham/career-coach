# Career Coach

Brutally honest resume analyzer that provides structured feedback, per-bullet rewrites, keyword gap analysis, and persona-specific hiring verdicts.

## Tech Stack

- **Backend**: FastAPI + Python
- **LLM**: NVIDIA NIM API (qwen/qwen3-235b-a22b)
- **Frontend**: React (Vite)
- **Deployment**: Railway (backend) + Vercel (frontend)

## Project Structure

```
career-coach/
├── backend/
│   ├── main.py              # FastAPI app with CORS
│   ├── routes/analyze.py    # POST /analyze endpoint
│   ├── services/
│   │   ├── parser.py        # PDF + text extraction
│   │   └── llm.py           # NVIDIA NIM API calls
│   ├── models/schemas.py    # Pydantic models
│   ├── prompts/personas.py  # 3 persona system prompts
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/      # React components
    │   ├── api/analyze.js   # Axios API client
    │   └── App.jsx          # Main app with styling
    └── package.json
```

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your NVIDIA_API_KEY to .env
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

### Backend (.env)
```
NVIDIA_API_KEY=your_nvidia_key_here
```

### Frontend
Create `.env` in frontend directory:
```
VITE_API_URL=http://localhost:8000
```

## API Usage

**Endpoint**: `POST /analyze`

**Form Data**:
- `resume_text` (string, optional)
- `resume_file` (PDF file, optional)
- `job_description` (string, required)
- `persona` (string, required): "startup_founder" | "faang_recruiter" | "indian_it_manager"

**Validation**: One of `resume_text` or `resume_file` must be present.

## Personas

1. **Startup Founder** - Evaluates shipping, ownership, and speed
2. **FAANG Recruiter** - 6-second scan for metrics and keywords
3. **Indian IT Manager** - Practical stability and fitment focus

## Deployment

### Backend (Railway)
1. Connect GitHub repo to Railway
2. Set `NVIDIA_API_KEY` environment variable
3. Deploy

### Frontend (Vercel)
1. Import GitHub repo to Vercel
2. Set `VITE_API_URL` to Railway backend URL
3. Deploy