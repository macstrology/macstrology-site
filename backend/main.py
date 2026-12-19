"""MACstrology astronomy API.

This service calculates astronomical positions with Swiss Ephemeris 3.
Astrological interpretations are a separate layer and are not scientific predictions.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import swisseph3 as swe

app = FastAPI(
    title="MACstrology Ephemeris API",
    version="0.1.0",
    description="Astronomical calculations for MACstrology using Swiss Ephemeris 3 (AGPL).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://macstrology-site.netlify.app"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)

BODIES = {
    "Sun": swe.SE_SUN,
    "Moon": swe.SE_MOON,
    "Mercury": swe.SE_MERCURY,
    "Venus": swe.SE_VENUS,
    "Mars": swe.SE_MARS,
    "Jupiter": swe.SE_JUPITER,
    "Saturn": swe.SE_SATURN,
    "Uranus": swe.SE_URANUS,
    "Neptune": swe.SE_NEPTUNE,
    "Pluto": swe.SE_PLUTO,
}

ZODIAC = [
    "Koç", "Boğa", "İkizler", "Yengeç", "Aslan", "Başak",
    "Terazi", "Akrep", "Yay", "Oğlak", "Kova", "Balık",
]

class ChartRequest(BaseModel):
    birth_datetime: datetime = Field(..., description="ISO-8601 datetime including UTC offset")
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    house_system: str = Field(default="P", min_length=1, max_length=1)

class DailySkyRequest(BaseModel):
    datetime_utc: datetime | None = None

def to_julian_day(value: datetime) -> float:
    if value.tzinfo is None:
        raise HTTPException(status_code=422, detail="birth_datetime must include a timezone offset")
    utc = value.astimezone(timezone.utc)
    hour = utc.hour + utc.minute / 60 + utc.second / 3600 + utc.microsecond / 3_600_000_000
    return swe.julday(utc.year, utc.month, utc.day, hour, swe.SE_GREG_CAL)

def zodiac_position(longitude: float) -> dict[str, Any]:
    normalized = longitude % 360.0
    sign_index = int(normalized // 30)
    within = normalized - sign_index * 30
    degree = int(within)
    minute = int((within - degree) * 60)
    return {
        "sign": ZODIAC[sign_index],
        "degree": degree,
        "minute": minute,
        "longitude": round(normalized, 6),
    }

def calculate_bodies(jd: float) -> dict[str, Any]:
    result: dict[str, Any] = {}
    flags = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED
    for name, body_id in BODIES.items():
        values, _retflags = swe.calc_ut(jd, body_id, flags)
        longitude = float(values[0])
        speed = float(values[3])
        result[name] = {
            **zodiac_position(longitude),
            "latitude": round(float(values[1]), 6),
            "distance_au": round(float(values[2]), 8),
            "speed_longitude_deg_per_day": round(speed, 6),
            "retrograde": speed < 0,
        }
    return result

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "engine": "Swiss Ephemeris 3", "license": "AGPL-3.0-or-later"}

@app.post("/api/chart")
def natal_chart(request: ChartRequest) -> dict[str, Any]:
    jd = to_julian_day(request.birth_datetime)
    try:
        bodies = calculate_bodies(jd)
        cusps, ascmc = swe.houses_ex(
            jd,
            request.latitude,
            request.longitude,
            request.house_system.encode("ascii"),
        )
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Ephemeris calculation failed: {exc}") from exc

    ascendant = zodiac_position(float(ascmc[0]))
    midheaven = zodiac_position(float(ascmc[1]))
    houses = [
        {"house": index + 1, **zodiac_position(float(cusp))}
        for index, cusp in enumerate(cusps)
    ]
    return {
        "engine": "Swiss Ephemeris 3",
        "zodiac": "tropical",
        "house_system": request.house_system,
        "julian_day_ut": jd,
        "birth_datetime_utc": request.birth_datetime.astimezone(timezone.utc).isoformat(),
        "location": {"latitude": request.latitude, "longitude": request.longitude},
        "ascendant": ascendant,
        "midheaven": midheaven,
        "planets": bodies,
        "houses": houses,
        "notice": "Astronomical positions are calculated values. Astrological interpretations are not scientifically established predictions.",
    }

@app.post("/api/sky/today")
def daily_sky(request: DailySkyRequest) -> dict[str, Any]:
    moment = request.datetime_utc or datetime.now(timezone.utc)
    jd = to_julian_day(moment)
    try:
        bodies = calculate_bodies(jd)
        moon_phase = swe.pheno_ut(jd, swe.SE_MOON, swe.SEFLG_SWIEPH)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Ephemeris calculation failed: {exc}") from exc
    return {
        "engine": "Swiss Ephemeris 3",
        "datetime_utc": moment.astimezone(timezone.utc).isoformat(),
        "planets": bodies,
        "moon_phase_angle_degrees": round(float(moon_phase[0]), 4),
        "notice": "Astronomical data; any astrological interpretation is a separate, non-scientific layer.",
    }
