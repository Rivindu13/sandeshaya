"""
Homepage weather (WEATHER-01: "Weather outage does not break homepage").

Current conditions for Colombo from Open-Meteo (free, no API key, no
personal data sent). Results are kept for 15 minutes so readers never wait
on the weather service, and if it fails we keep showing the last good
reading for up to 6 hours; after that the card is simply hidden.
"""

import logging
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from threading import Lock

import httpx

logger = logging.getLogger("sandeshaya.weather")

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"
COLOMBO = {"latitude": 6.9271, "longitude": 79.8612}
FRESH_SECONDS = 15 * 60
STALE_LIMIT_SECONDS = 6 * 60 * 60
RETRY_AFTER_FAILURE_SECONDS = 60
TIMEOUT_SECONDS = 4.0

# WMO weather codes -> (English, Sinhala, icon)
CONDITIONS: dict[int, tuple[str, str, str]] = {
    0: ("Clear sky", "පැහැදිලි අහස", "☀️"),
    1: ("Mainly clear", "බොහෝ දුරට පැහැදිලියි", "🌤️"),
    2: ("Partly cloudy", "මද වශයෙන් වළාකුළු සහිතයි", "⛅"),
    3: ("Overcast", "වළාකුළින් බර අහසක්", "☁️"),
    45: ("Fog", "මීදුම සහිතයි", "🌫️"),
    48: ("Fog", "මීදුම සහිතයි", "🌫️"),
    51: ("Light drizzle", "සුළු පොද වැසි", "🌦️"),
    53: ("Drizzle", "පොද වැසි", "🌦️"),
    55: ("Heavy drizzle", "තද පොද වැසි", "🌧️"),
    61: ("Light rain", "සුළු වැසි", "🌦️"),
    63: ("Rain", "වැසි", "🌧️"),
    65: ("Heavy rain", "තද වැසි", "🌧️"),
    80: ("Rain showers", "වැසි", "🌦️"),
    81: ("Rain showers", "වැසි", "🌧️"),
    82: ("Violent rain showers", "ඉතා තද වැසි", "⛈️"),
    95: ("Thunderstorm", "ගිගුරුම් සහිත වැසි", "⛈️"),
    96: ("Thunderstorm with hail", "ගිගුරුම් සහිත වැසි", "⛈️"),
    99: ("Thunderstorm with hail", "ගිගුරුම් සහිත වැසි", "⛈️"),
}
UNKNOWN = ("Weather", "කාලගුණය", "🌡️")


@dataclass
class Weather:
    city: str
    city_sinhala: str
    temperature_c: int
    condition: str
    condition_sinhala: str
    icon: str
    humidity: int
    updated_at: datetime
    # True when this is an older reading because the service is unavailable.
    stale: bool = False


class WeatherService:
    def __init__(self, client: httpx.Client | None = None):
        self._client = client or httpx.Client(timeout=TIMEOUT_SECONDS)
        self._lock = Lock()
        self._last: Weather | None = None
        self._fetched_at = 0.0      # monotonic time of the last good reading
        self._failed_at = -1e9      # monotonic time of the last failure

    def _fetch(self) -> Weather:
        response = self._client.get(OPEN_METEO_URL, params={
            **COLOMBO,
            "current": "temperature_2m,relative_humidity_2m,weather_code",
            "timezone": "Asia/Colombo",
        })
        response.raise_for_status()
        current = response.json()["current"]
        english, sinhala, icon = CONDITIONS.get(int(current["weather_code"]), UNKNOWN)
        return Weather(
            city="Colombo", city_sinhala="කොළඹ",
            temperature_c=round(float(current["temperature_2m"])),
            condition=english, condition_sinhala=sinhala, icon=icon,
            humidity=round(float(current["relative_humidity_2m"])),
            updated_at=datetime.now(timezone.utc),
        )

    def current(self) -> Weather | None:
        now = time.monotonic()
        with self._lock:
            if self._last and now - self._fetched_at < FRESH_SECONDS:
                return self._last
            # Don't hammer a failing service on every page view.
            if now - self._failed_at >= RETRY_AFTER_FAILURE_SECONDS:
                try:
                    self._last = self._fetch()
                    self._fetched_at = now
                    return self._last
                except (httpx.HTTPError, KeyError, ValueError, TypeError) as error:
                    self._failed_at = now
                    logger.warning("Weather service unavailable: %s", error)
            if self._last and now - self._fetched_at < STALE_LIMIT_SECONDS:
                return Weather(**{**self._last.__dict__, "stale": True})
            return None


_service: WeatherService | None = None


def get_weather_service() -> WeatherService:
    global _service
    if _service is None:
        _service = WeatherService()
    return _service
