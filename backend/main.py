from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.analyze import router as analyze_router
import os

app = FastAPI(title="Career Coach API", description="Brutally honest resume analyzer")

# Configure CORS
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]

# Add Railway production URL when deploying
railway_url = os.getenv("RAILWAY_PUBLIC_DOMAIN")
if railway_url:
    origins.append(f"https://{railway_url}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze_router, prefix="", tags=["analysis"])


@app.get("/")
async def root():
    return {"message": "Career Coach API is running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}