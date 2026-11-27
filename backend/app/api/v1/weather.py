from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.schemas.news import ApiModel
from app.services.weather import WeatherService, get_weather_service

router = APIRouter(prefix="/api/v1/weather", tags=["Public Weather"])


class WeatherOut(ApiModel):
    city: str
    city_sinhala: str
    temperature_c: int
    condition: str
    condition_sinhala: str
    icon: str
    humidity: int
    updated_at: datetime
    stale: bool


@router.get("", response_model=WeatherOut)
def current_weather(response: Response, service: WeatherService = Depends(get_weather_service)):
    """Colombo's current weather. 503 if there's no reading at all; the site
    then hides the weather card and the rest of the page is unaffected."""
    weather = service.current()
    if weather is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Weather is unavailable right now.")
    response.headers["Cache-Control"] = "public, max-age=300"
    return WeatherOut(**weather.__dict__)
