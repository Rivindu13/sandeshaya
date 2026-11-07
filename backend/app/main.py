
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.v1.public import router as public_router
from app.api.v1.auth import router as auth_router
from app.api.v1.admin import router as admin_router
from app.api.v1.editorial import router as editorial_router

from app.db.session import get_db

app = FastAPI(
    title="Sandeshaya News API",
    version="0.1.0",
    description="Backend API for Sandeshaya Digital News Platform"
)
app.include_router(public_router)
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(editorial_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.get("/api/v1/health")
def health_check():
    return {
        "status": "ok",
        "service": "sandeshaya-api",
        "version": "0.1.0"
    }

@app.get("/api/v1/health/db")
def database_health(db: Session = Depends(get_db)):
    database_name = db.execute(
        text("SELECT current_database()")
    ).scalar_one()

    return {
        "status": "ok",
        "database": "connected",
        "database_name": database_name,
    }
