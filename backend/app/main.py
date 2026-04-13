from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from .routers import claims_router

app = FastAPI(
    title="FactGlass MVP",
    description="AI-ассистент для проверки новостей на фейки",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(claims_router)


@app.on_event("startup")
async def startup():
    Base.metadata.create_all(bind=engine)


@app.get("/")
async def root():
    return {"message": "FactGlass API v1.0", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "ok"}
