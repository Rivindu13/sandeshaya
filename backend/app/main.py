
from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.v1.admin_users import router as admin_users_router
from app.api.v1.ads import cms_router as ads_cms_router
from app.api.v1.ads import public_router as ads_public_router
from app.api.v1.audit_log import router as audit_log_router
from app.api.v1.weather import router as weather_router
from app.api.v1.auth import router as auth_router
from app.api.v1.cms_articles import router as cms_articles_router
from app.api.v1.media import cms_router as media_cms_router
from app.api.v1.media import public_router as media_public_router
from app.api.v1.engagement import cms_router as comments_cms_router
from app.api.v1.engagement import public_router as engagement_public_router
from app.api.v1.public import router as public_router
from app.api.v1.ticker import cms_router as ticker_cms_router
from app.api.v1.ticker import public_router as ticker_public_router
from app.db.session import get_db

app = FastAPI(
    title="Sandeshaya News API",
    version="0.2.0",
    description="Backend API for Sandeshaya Digital News Platform",
)

# Only the Next.js server calls this API (server to server), so no CORS
# middleware is needed: browsers are never given the API's address.
app.include_router(public_router)
app.include_router(auth_router)
app.include_router(admin_users_router)
app.include_router(cms_articles_router)
app.include_router(media_cms_router)
app.include_router(media_public_router)
app.include_router(ticker_public_router)
app.include_router(ticker_cms_router)
app.include_router(engagement_public_router)
app.include_router(comments_cms_router)
app.include_router(ads_public_router)
app.include_router(ads_cms_router)
app.include_router(weather_router)
app.include_router(audit_log_router)


@app.get("/api/v1/health")
def health_check():
    return {
        "status": "ok",
        "service": "sandeshaya-api",
        "version": app.version,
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
