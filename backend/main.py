"""MACstrology astronomy API.

This service calculates astronomical positions with Swiss Ephemeris 3.
Astrological interpretations are a separate layer and are not scientific predictions.
"""
from __future__ import annotations

from datetime import datetime, timezone, timedelta
import base64
import os
import re
import asyncio
from typing import Any

from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import swisseph3 as swe
import httpx

app = FastAPI(
    title="MACstrology Ephemeris API",
    version="0.1.0",
    description="Astronomical calculations for MACstrology using Swiss Ephemeris 3 (AGPL).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept", "Authorization"],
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

class YearForecastRequest(BaseModel):
    birth_datetime: datetime = Field(..., description="ISO-8601 datetime including UTC offset")
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)

class DailySkyRequest(BaseModel):
    datetime_utc: datetime | None = None

class CoffeeFollowUpRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=500)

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
    # Swiss Ephemeris returns cusps[0] as an unused placeholder;
    # actual houses are stored at indices 1 through 12.
    houses = [
        {"house": index + 1, **zodiac_position(float(cusp))}
        for index, cusp in enumerate(cusps[1:13])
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

@app.post("/api/forecast/2027")
def personal_forecast_2027(request: YearForecastRequest) -> dict[str, Any]:
    """Monthly transit-to-natal aspect windows for a symbolic 2027 overview."""
    natal_jd = to_julian_day(request.birth_datetime)
    try:
        natal = calculate_bodies(natal_jd)
        cusps, _ascmc = swe.houses_ex(natal_jd, request.latitude, request.longitude, b"P")
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Birth chart calculation failed: {exc}") from exc

    # Ignore Swiss Ephemeris' unused cusp[0]; use exactly the 12 real house cusps.
    cusp_values = [float(value) % 360 for value in cusps[1:13]]

    def house_for_longitude(longitude: float) -> int:
        position = float(longitude) % 360
        for index in range(12):
            start = cusp_values[index]
            end = cusp_values[(index + 1) % 12]
            distance = (position - start) % 360
            span = (end - start) % 360
            if distance < span:
                return index + 1
        return 12

    natal_houses = {name: house_for_longitude(data["longitude"]) for name, data in natal.items()}
    transit_names = ("Jupiter", "Saturn", "Uranus", "Neptune", "Pluto")
    natal_names = ("Sun", "Moon", "Venus", "Mars", "Jupiter", "Saturn")
    aspect_targets = ((0, "Kavuşum"), (60, "Altmışlık"), (90, "Kare"), (120, "Üçgen"), (180, "Karşıt"))
    months: dict[int, list[dict[str, Any]]] = {month: [] for month in range(1, 13)}
    # Sample every five days so a monthly overview is less dependent on one snapshot.
    for day_index in range(0, 365, 5):
        sample = datetime(2027, 1, 1, 12, tzinfo=timezone.utc) + timedelta(days=day_index)
        if sample.year != 2027:
            continue
        transit = calculate_bodies(to_julian_day(sample))
        for moving in transit_names:
            for natal_name in natal_names:
                separation = angular_distance(transit[moving]["longitude"], natal[natal_name]["longitude"])
                for exact, aspect_name in aspect_targets:
                    orb = abs(separation - exact)
                    limit = 3.0 if moving in ("Uranus", "Neptune", "Pluto") else 4.0
                    if orb <= limit:
                        months[sample.month].append({
                            "date": sample.date().isoformat(),
                            "transit_planet": moving,
                            "natal_planet": natal_name,
                            "aspect": aspect_name,
                            "orb": round(orb, 2),
                            "transit_sign": transit[moving]["sign"],
                            "transit_house": house_for_longitude(transit[moving]["longitude"]),
                            "natal_house": natal_houses[natal_name],
                            "retrograde": transit[moving]["retrograde"],
                        })
                        break
    output = []
    scoring_events_by_month: dict[int, list[dict[str, Any]]] = {}
    for month, events in months.items():
        # Keep the closest sampled pass for each planet/aspect/natal-planet combination.
        best: dict[tuple[str, str, str], dict[str, Any]] = {}
        for event in events:
            key = (event["transit_planet"], event["natal_planet"], event["aspect"])
            if key not in best or event["orb"] < best[key]["orb"]:
                best[key] = event
        # Keep all best aspect matches for scoring; the UI still shows only six.
        scoring_events_by_month[month] = list(best.values())
        ranked = sorted(best.values(), key=lambda event: event["orb"])[:6]
        output.append({"month": month, "events": ranked})
    # Build symbolic category scores from the same calculated transit events.
    # These scores describe emphasis in the chart, not probabilities or guaranteed outcomes.
    category_rules = {
        "career": {"natal": {"Sun", "Mars", "Jupiter", "Saturn"}, "transit": {"Jupiter", "Saturn", "Uranus", "Pluto"}, "houses": {10, 6}},
        "love": {"natal": {"Venus", "Moon"}, "transit": {"Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"}, "houses": {5, 7}},
        "money": {"natal": {"Venus", "Jupiter", "Saturn"}, "transit": {"Jupiter", "Saturn", "Uranus", "Pluto"}, "houses": {2, 8}},
        "personal": {"natal": {"Sun", "Moon"}, "transit": {"Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"}, "houses": {1, 9, 12}},
    }
    aspect_weights = {"Üçgen": 1.0, "Altmışlık": 0.9, "Kavuşum": 0.85, "Karşıt": 0.65, "Kare": 0.6}
    category_labels = {
        "career": "Kariyer ve hedefler",
        "love": "Aşk ve ilişkiler",
        "money": "Para ve kaynaklar",
        "personal": "Kişisel gelişim",
    }
    highlights = {}
    for category, rule in category_rules.items():
        raw_monthly_scores = []
        for month_data in output:
            score = 0.0
            for event in scoring_events_by_month[month_data["month"]]:
                natal_match = event["natal_planet"] in rule["natal"]
                house_match = event["transit_house"] in rule["houses"] or event["natal_house"] in rule["houses"]
                if event["transit_planet"] in rule["transit"] and (natal_match or house_match):
                    orb_factor = max(0.0, 1.0 - event["orb"] / 5.0)
                    score += aspect_weights.get(event["aspect"], 0.5) * orb_factor
            raw_monthly_scores.append({"month": month_data["month"], "score": score})
        # Rank using full precision; ties are always resolved in favor of the earlier month.
        ranked_months = sorted(raw_monthly_scores, key=lambda item: (-item["score"], item["month"]))
        best = ranked_months[0]
        top_months = [
            {"month": item["month"], "score": round(item["score"], 2)}
            for item in ranked_months[:3] if item["score"] > 0
        ]
        monthly_scores = [
            {"month": item["month"], "score": round(item["score"], 2)}
            for item in raw_monthly_scores
        ]
        winning_events = [
            event for event in scoring_events_by_month[best["month"]]
            if event["transit_planet"] in rule["transit"]
            and (event["natal_planet"] in rule["natal"]
                 or event["transit_house"] in rule["houses"]
                 or event["natal_house"] in rule["houses"])
        ] if best["score"] > 0 else []
        winning_events = sorted(winning_events, key=lambda event: (event["orb"], event["date"], event["transit_planet"], event["natal_planet"]))[:3]
        highlights[category] = {
            "label": category_labels[category],
            "month": best["month"] if best["score"] > 0 else None,
            "score": round(best["score"], 2),
            "top_months": top_months,
            "monthly_scores": monthly_scores,
            "reasons": winning_events,
        }

    natal_placements = []
    for planet_name in ("Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"):
        if planet_name in natal:
            house_number = natal_houses[planet_name]
            natal_placements.append({
                "planet": planet_name,
                "house": house_number,
                "planet_theme": PLANET_THEMES.get(planet_name, "kişisel temaların"),
                "house_theme": HOUSE_THEMES.get(house_number, "yaşamındaki ilgili alanlar"),
            })

    for category, data in highlights.items():
        for event in data.get("reasons", []):
            event["transit_planet_theme"] = PLANET_THEMES.get(event["transit_planet"], "değişim ve gelişim")
            event["natal_planet_theme"] = PLANET_THEMES.get(event["natal_planet"], "kişisel temaların")
            event["transit_house_theme"] = HOUSE_THEMES.get(event["transit_house"], "yaşamındaki ilgili alanlar")
            event["natal_house_theme"] = HOUSE_THEMES.get(event["natal_house"], "yaşamındaki ilgili alanlar")

    return {
        "year": 2027,
        "engine": "Swiss Ephemeris 3",
        "algorithm_version": "2027-forecast-v2",
        "house_system": "Placidus",
        "months": output,
        "natal_placements": natal_placements,
        "highlights": highlights,
        "notice": "Highlights are symbolic astrology indicators based on sampled transit-to-natal aspects, not scientifically validated predictions or guaranteed outcomes.",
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


SIGN_KEYS = [
    "aries", "taurus", "gemini", "cancer", "leo", "virgo",
    "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
]
SIGN_SYMBOLS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"]
HOUSE_THEMES = {
    1: "kişisel duruşun, başlangıçların ve kendini ifade etme biçimin",
    2: "maddi kaynakların, özdeğerin ve sahip olduklarını yönetme biçimin",
    3: "iletişim, öğrenme, yakın çevre ve günlük hareketlilik",
    4: "ev, aile, kökler ve iç dünyandaki güven ihtiyacı",
    5: "yaratıcılık, keyif, romantizm ve kendini özgürce ortaya koyma",
    6: "iş düzeni, günlük sorumluluklar, alışkanlıklar ve bedenine bakım",
    7: "ikili ilişkiler, ortaklıklar ve karşılıklı beklentiler",
    8: "paylaşılan kaynaklar, mahremiyet, dönüşüm ve derin bağlar",
    9: "eğitim, uzaklar, inançlar ve dünyaya bakışın",
    10: "kariyer, toplumsal hedefler ve görünür sorumluluklar",
    11: "arkadaşlıklar, ekipler, topluluklar ve gelecek hedefleri",
    12: "dinlenme, içe dönüş, kapanışlar ve perde arkasında kalan konular",
}
PLANET_LABELS = {
    "Sun": "Güneş", "Moon": "Ay", "Mercury": "Merkür", "Venus": "Venüs",
    "Mars": "Mars", "Jupiter": "Jüpiter", "Saturn": "Satürn",
    "Uranus": "Uranüs", "Neptune": "Neptün", "Pluto": "Plüton",
}
PLANET_THEMES = {
    "Sun": "odak ve canlılık", "Moon": "duygusal ihtiyaçlar ve günlük ritim",
    "Mercury": "iletişim ve zihinsel planlar", "Venus": "ilişkiler, uyum ve değerler",
    "Mars": "harekete geçme ve mücadele biçimi", "Jupiter": "büyüme ve yeni ufuklar",
    "Saturn": "sorumluluk, sınırlar ve yapı kurma",
    "Uranus": "yenilik ve özgürleşme ihtiyacı", "Neptune": "hayal gücü ve belirsizlikleri ayırt etme",
    "Pluto": "derin dönüşüm ve güç dengeleri",
}

def angular_distance(a: float, b: float) -> float:
    return abs((a - b + 180.0) % 360.0 - 180.0)

def transit_aspects(bodies: dict[str, Any]) -> list[dict[str, Any]]:
    targets = [(0, "kavuşum"), (60, "altmışlık"), (90, "kare"), (120, "üçgen"), (180, "karşıt")]
    names = list(bodies.keys())
    found = []
    for i, first in enumerate(names):
        for second in names[i + 1:]:
            separation = angular_distance(bodies[first]["longitude"], bodies[second]["longitude"])
            for exact, label in targets:
                orb = abs(separation - exact)
                limit = 6 if exact in (0, 180, 90) else 4
                if orb <= limit:
                    found.append({
                        "first": first, "second": second, "aspect": label,
                        "angle": round(separation, 2), "orb": round(orb, 2)
                    })
                    break
    return found

@app.post("/api/horoscope/daily")
def daily_horoscope(request: DailySkyRequest) -> dict[str, Any]:
    """Create rule-based daily astrology readings from actual current transits.

    Uses whole-sign houses from each solar sign as a general-interest proxy.
    This is not a personalized natal-chart transit reading.
    """
    moment = request.datetime_utc or datetime.now(timezone.utc)
    jd = to_julian_day(moment)
    try:
        bodies = calculate_bodies(jd)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Ephemeris calculation failed: {exc}") from exc

    aspects = transit_aspects(bodies)
    readings = []
    for sign_index, sign_name in enumerate(ZODIAC):
        placements = []
        for planet in ("Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"):
            body = bodies[planet]
            house = ((int(body["longitude"] // 30) - sign_index) % 12) + 1
            placements.append({
                "planet": planet,
                "planet_name": PLANET_LABELS[planet],
                "transit_sign": body["sign"],
                "degree": body["degree"],
                "minute": body["minute"],
                "house_from_sun_sign": house,
                "house_theme": HOUSE_THEMES[house],
                "retrograde": body["retrograde"],
            })

        focus = [p for p in placements if p["planet"] in ("Sun", "Moon", "Mercury", "Venus", "Mars")]
        lead = focus[0]
        second = focus[1]
        third = next((p for p in placements if p["planet"] in ("Jupiter", "Saturn")), placements[-1])
        sentence_one = (
            f"{lead['planet_name']} {lead['transit_sign']} burcunda ve Güneş burcuna göre "
            f"{lead['house_from_sun_sign']}. ev alanında. Bugünün ana odağı {lead['house_theme']}; "
            f"{PLANET_THEMES[lead['planet']]} başlıklarını gözden geçirebilirsin."
        )
        sentence_two = (
            f"{second['planet_name']} {second['transit_sign']} burcunda "
            f"{second['house_from_sun_sign']}. ev konularını vurguluyor: {second['house_theme']}. "
            f"Bu alanlarda acele varsayımlar yerine açık iletişim ve somut bilgi yardımcı olabilir."
        )
        retro_note = " Retro hareket, bu temada yeniden değerlendirme ve gözden geçirme yaklaşımını öne çıkarır." if third["retrograde"] else ""
        sentence_three = (
            f"{third['planet_name']} geçişi {third['house_from_sun_sign']}. evindeki "
            f"{third['house_theme']} konusunu gündeme taşıyor.{retro_note}"
        )
        relevant_aspects = [
            a for a in aspects
            if a["first"] in ("Sun", "Moon", "Mercury", "Venus", "Mars")
            and a["second"] in ("Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn")
        ][:3]
        readings.append({
            "key": SIGN_KEYS[sign_index],
            "name": sign_name,
            "symbol": SIGN_SYMBOLS[sign_index],
            "text": " ".join([sentence_one, sentence_two, sentence_three]),
            "transits": placements,
            "aspects": relevant_aspects,
        })

    return {
        "engine": "Swiss Ephemeris 3 + MACstrology rule-based interpretation engine",
        "datetime_utc": moment.astimezone(timezone.utc).isoformat(),
        "method": "Tropical zodiac; whole-sign houses counted from solar sign; major geocentric transit aspects.",
        "readings": readings,
        "notice": "General solar-sign interpretation, not a personalized natal-chart reading. Astrology is not a scientifically established prediction method.",
    }


@app.post("/api/coffee/reading")
async def coffee_reading(
    images: list[UploadFile] = File(...),
    image_roles: list[str] = Form(default=[]),
    topic: str = Form(default="Genel"),
) -> dict[str, Any]:
    """Analyze up to three Turkish coffee cup photos together with Gemini vision."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Kahve falı görsel analiz servisi yapılandırılmadı. Render ortamına GEMINI_API_KEY eklenmeli.",
        )
    if not images or len(images) > 3:
        raise HTTPException(status_code=400, detail="Bir ila üç fincan fotoğrafı yükleyebilirsin.")
    allowed_types = {"image/jpeg", "image/png", "image/webp"}
    if image_roles and (len(image_roles) != len(images) or any(role not in {"cup_inside", "saucer"} for role in image_roles)):
        raise HTTPException(status_code=400, detail="Her fotoğraf için Tabak veya Fincan içi türünü seç.")
    if not image_roles:
        image_roles = ["cup_inside"] * len(images)
    image_parts = []
    for index, image in enumerate(images):
        if image.content_type not in allowed_types:
            raise HTTPException(status_code=415, detail="Lütfen JPG, PNG veya WEBP formatında fotoğraflar yükle.")
        image_bytes = await image.read(8 * 1024 * 1024 + 1)
        if len(image_bytes) > 8 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Her fotoğraf en fazla 8 MB olabilir.")
        if not image_bytes:
            raise HTTPException(status_code=400, detail="Yüklenen fotoğraflardan biri boş görünüyor.")
        role_label = "TABAK" if image_roles[index] == "saucer" else "FİNCANIN İÇİ"
        image_parts.append({"text": f"FOTOĞRAF {index + 1} TÜRÜ: Kullanıcının seçimi: {role_label}. Bu görseli bu türe göre yorumla."})
        image_parts.append({
            "inline_data": {
                "mime_type": image.content_type,
                "data": base64.b64encode(image_bytes).decode("ascii"),
            }
        })
    prompt = (
        """MACSTROLOGY KAHVE FALI — GÖRSEL KANITA DAYALI YORUM

Sen sıcak, dikkatli ve deneyimli bir Türk kahvesi falcısı gibi konuşuyorsun. Görevin uzun bir metin üretmek değil; bu fotoğraflara özgü, gözle görülebilen telve izlerinden hareketle tutarlı ve samimi bir fal sohbeti kurmak.

GÖRSELLERİ OKUMA KURALLARI
- Her fotoğrafın yanında türü açıkça yazıyor: TABAK veya FİNCANIN İÇİ. Bu ayrımı kesinlikle koru. Tabak izlerini fincanın içine, fincan izlerini tabağa taşıma.
- Birden fazla fincan fotoğrafı aynı fincanın farklı açıları olabilir. Önce görüntüleri birlikte değerlendir; açı değişince aynı izi yeni bir sembol gibi tekrar anlatma.
- Önce yalnızca gerçekten seçilebilen görsel özellikleri belirle: telvenin konumu (ağız/kenar, orta duvar, dip), biçimi, yönü, yoğunluğu, açıklık-koyuluk ve çevresindeki boşluk. Sonra sembolik anlam ver.
- Görselde net bir figür yoksa sembol icat etme. “Şu an belirgin bir kuş figürü seçilmiyor; daha çok aşağı doğru uzanan ince bir iz var” diyebilirsin. Belirsiz şekilleri kesin hükümle adlandırma.
- Fincanın kulpu görünmüyorsa kulba göre sağ-sol yönü uydurma. Fotoğraf açısı nedeniyle konum belirsizse bunu belirt.
- Aynı telve birikimini hem yol, hem kuş, hem insan, hem de başka semboller diye çoğaltma. Bir şekle en fazla bir ana sembolik anlam ver.
- Fotoğraf bulanık, karanlık, uzak veya eksikse bunu dürüstçe söyle; görselin desteklemediği ayrıntıları tamamlama.
- Fotoğrafları görsel olarak analiz et; kullanıcının seçtiği fal odağı dışında hayat hikâyesi, meslek, ilişki durumu veya kişilik özelliği varsayma.

YORUMUN MANTIĞI
1. Kısa bir girişte fincanın genel görünümünü anlat: telve dipte mi toplanmış, duvarlarda mı iz bırakmış, açık alanlar nerede?
2. En fazla 2-4 belirgin izi seç. Her biri için önce “Nerede ve nasıl görünüyor?” sorusunu cevapla; ardından geleneksel falda neyi çağrıştırdığını söyle. Görsel kanıt zayıfsa o izi ana sembol yapma.
3. İzler arasında gerçekten görsel bir bağlantı varsa bunu anlat. Örneğin dipteki yoğun birikimden kenara uzanan tek bir akış varsa bunu aynı şeklin devamı olarak yorumla. Birbirinden kopuk izleri zorla hikâyeye bağlama.
4. TABAK fotoğrafı varsa ayrı bir kısa bölümde değerlendir. Tabağın genel birikimini ve akış yönünü fincanla karıştırmadan yorumla; tabağın fincanı “doğruladığını” iddia etme.
5. Fal odağına (aşağıda veriliyor) öncelik ver. Diğer konulara ancak fotoğraflarda onları çağrıştıran somut bir iz varsa değin. Her falda aşk, iş, para ve dilek başlıklarını doldurmak zorunda değilsin.
6. Yorumunu ihtimalli ve eğlence amaçlı bir fal diliyle kur. Kesin tarih, garanti, kaçınılmaz gelecek veya korkutucu kehanet verme. Sırf olumlu olsun diye her izi güzel habere bağlama; bekleyiş, kararsızlık veya henüz netleşmemiş bir konu da çıkabilir.

ÜSLUP VE ÇIKTI — ÇOK ÖNEMLİ
- Sen soğuk bir görsel analiz raporu yazmıyorsun; karşısında sevdiği birine kahvesini yorumlayan, samimi, neşeli ve sezgili bir Türk kahvesi falcısısın. Kullanıcıyla sıcak bir sohbet kur.
- Dilin çok samimi, canlı, sıcak ve gündelik Türkçe olsun; sanki karşılıklı kahve içip sohbet ediyormuşsun gibi yaz. Kitap dili, yapay zekâ dili, resmî anlatım veya fal raporu gibi konuşma.
- “Canım”, “kız”, “balım”, “güzelim”, “hayatım” gibi doğal hitapları yerinde ve ölçülü kullan. Kullanıcıya doğrudan seslen; “bak şimdi”, “şu iz var ya”, “ben burada ... hissi alıyorum” gibi konuşma diline uygun geçişler yap.
- Cümleler kısa, akıcı ve konuşur gibi olsun. Her paragraf birbirine bağlansın; kuru sembol açıklamaları sıralama. Samimiyet uğruna kullanıcı hakkında bilgi uydurma veya kesin kehanette bulunma.
- “Fincanın içi incelendiğinde”, “görselde gözlemlenmektedir”, “bu görünüm geleneksel olarak...” gibi laboratuvar/rapor dili kullanma. Bunun yerine “Balım, fincanın dibindeki şu koyu telve var ya...” gibi yaşayan, konuşma dilinde cümleler kur.
- Önce gördüğün izi kısa ve anlaşılır biçimde anlat, ardından fal dilindeki çağrışımını sohbet eder gibi yorumla. Teknik gözlem listesini kullanıcıya okuma; görsel kanıtı korurken bunu doğal bir hikâyeye dönüştür.
- Yorum kişiye özel hissettirsin ama fotoğraflarda görünmeyen ilişki, meslek, aile veya kişilik ayrıntıları uydurma. Kullanıcının hayatını bildiğini ima etme.
- Kısa ama dolu yaz. Aynı fikri farklı cümlelerle uzatma; genel geçer teselli ve herkesin falına uyabilecek klişelerden kaçın.
- Markdown işaretleri kullanma: ###, ** veya madde işaretleri kullanma. Gerekirse kısa, sıcak ara başlıklar kullan; rapor başlıkları gibi sıralama yapma.
- “Fotoğraf 1”, “Fotoğraf 2” diye kullanıcıya rapor sunma. Fincan ve tabak ayrımını doğal geçişlerle anlat.
- Açılışta kısa, samimi bir hitapla birlikte fincandaki en ayırt edici izi sohbete taşı. Uzun hazır karşılama yazma.
- Son cümlede otomatik “yolların açık, bahtın güzel olsun” kalıbı yerine, yorumun içeriğine bağlanan kişisel ve içten bir kapanış yap.

Fal odağı: """ + topic
    )
    # Accept a detailed 8–12 paragraph fortune; reject greetings and clipped fragments.
    def is_complete_reading(text: str) -> bool:
        cleaned = (text or "").strip()
        paragraphs = [p for p in re.split(r"\n\s*\n", cleaned) if p.strip()]
        return 8 <= len(paragraphs) <= 12 and len(cleaned.split()) >= 160

    payload = {
        "contents": [{
            "role": "user",
            "parts": [{"text": prompt + "\n\nÇIKTI UZUNLUĞU: 8 ila 12 dolu paragraf yaz; 8 paragraftan az, 12 paragraftan fazla olmasın. Yaklaşık 180-260 kelime kullan. Sadece selamlama veya giriş yapıp bırakma. İlk paragrafta fincanın genel havasını ve en belirgin izini anlat. Sonraki paragraflarda farklı ve gerçekten görülebilen telve izlerini; konum, şekil, yoğunluk, yön ve boşluklarıyla birlikte ayrı ayrı ele al, ardından bunları kullanıcının seçtiği fal odağıyla ilişkilendir. En az 3-4 somut görsel ayrıntıyı değerlendir; aynı izi farklı semboller gibi tekrar etme ve fotoğrafta görünmeyen şekilleri asla uydurma. Varsa tabak yorumunu fincandan ayrı yap. Yorumun kendi içinde tutarlı, kişiye özel hissettiren, sıcak ve tamamlanmış olsun. Son paragrafta doğal bir sohbet kapanışı yap. Uzunluğu boş tekrarlarla doldurma."}, *image_parts],
        }],
        "generationConfig": {"temperature": 0.8, "maxOutputTokens": 2800},
    }
    try:
        response = None
        retryable_statuses = {429, 500, 502, 503, 504}
        models = ["gemini-3.8-flash", "gemini-3.5-flash-lite"]
        last_detail = "Kahve falı servisi şu anda yoğun."
        async with httpx.AsyncClient(timeout=65.0) as client:
            for model_index, model_name in enumerate(models):
                for attempt in range(1):
                    try:
                        response = await client.post(
                            f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent",
                            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                            json=payload,
                        )
                    except httpx.TimeoutException as timeout_exc:
                        # A Gemini timeout must not skip the configured secondary vision provider.
                        last_detail = f"{model_name} görsel analizi zaman aşımına uğradı: {str(timeout_exc)[:180]}"
                        print(f"[coffee-reading] {last_detail}; trying next provider", flush=True)
                        break
                    except httpx.RequestError as request_exc:
                        last_detail = f"{model_name} bağlantı hatası: {str(request_exc)[:180]}"
                        print(f"[coffee-reading] {last_detail}; trying next provider", flush=True)
                        break
                    if response.status_code < 400:
                        data = response.json()
                        candidates = data.get("candidates", [])
                        parts = candidates[0].get("content", {}).get("parts", []) if candidates else []
                        reading = "\n\n".join(
                            part.get("text", "") for part in parts if part.get("text")
                        ).strip()
                        if is_complete_reading(reading):
                            return {
                                "reading": reading,
                                "topic": topic,
                                "model": model_name,
                                "images_analyzed": len(images),
                                "notice": "Geleneksel kahve falı sembollerine dayalı yorum.",
                            }
                        last_detail = "Gemini tamamlanmış bir fal yorumu üretemedi veya yanıt çok kısa kaldı."
                        break
                    try:
                        last_detail = response.json().get("error", {}).get("message", last_detail)
                    except Exception:
                        pass
                    if response.status_code not in retryable_statuses:
                        break
                    if attempt == 0:
                        await asyncio.sleep(0.5)
                # If primary model is unavailable, try the supported Flash-Lite fallback.
        # Secondary vision provider: used only when Gemini cannot serve the request.
        openai_key = os.getenv("OPENAI_API_KEY")
        if openai_key:
            openai_content = [{"type": "input_text", "text": prompt}]
            for part in image_parts:
                if "text" in part:
                    continue
                inline = part.get("inline_data", {})
                mime = inline.get("mime_type", "image/jpeg")
                encoded = inline.get("data", "")
                openai_content.append({
                    "type": "input_image",
                    "image_url": f"data:{mime};base64,{encoded}",
                    "detail": "high",
                })
            try:
                async with httpx.AsyncClient(timeout=65.0) as client:
                    fallback_response = await client.post(
                        "https://api.openai.com/v1/responses",
                        headers={"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"},
                        json={
                            "model": os.getenv("OPENAI_VISION_MODEL", "gpt-5.4-mini"),
                            "input": [{"role": "user", "content": openai_content}],
                            "max_output_tokens": 2800,
                        },
                    )
                if fallback_response.status_code < 400:
                    fallback_data = fallback_response.json()
                    fallback_text = fallback_data.get("output_text", "").strip()
                    if not fallback_text:
                        fallback_text = "\n\n".join(
                            item.get("text", "")
                            for output in fallback_data.get("output", [])
                            for item in output.get("content", [])
                            if item.get("type") in {"output_text", "text"} and item.get("text")
                        ).strip()
                    if is_complete_reading(fallback_text):
                        return {
                            "reading": fallback_text,
                            "topic": topic,
                            "model": os.getenv("OPENAI_VISION_MODEL", "gpt-5.4-mini"),
                            "provider": "openai_fallback",
                            "images_analyzed": len(images),
                            "notice": "Geleneksel kahve falı sembollerine dayalı yorum.",
                        }
                else:
                    try:
                        fallback_detail = fallback_response.json().get("error", {}).get("message", "")
                    except Exception:
                        fallback_detail = ""
                    last_detail += f" | Yedek servis: {fallback_detail[:220]}"
            except httpx.TimeoutException as fallback_exc:
                last_detail += f" | Yedek servis zaman aşımı: {str(fallback_exc)[:180]}"
                print(f"[coffee-reading] {last_detail}", flush=True)
            except httpx.RequestError as fallback_exc:
                last_detail += f" | Yedek servis bağlantı hatası: {str(fallback_exc)[:180]}"
                print(f"[coffee-reading] {last_detail}", flush=True)
        else:
            last_detail += " | Yedek servis henüz yapılandırılmadı (OPENAI_API_KEY eksik)."
            print(f"[coffee-reading] {last_detail}", flush=True)
        raise HTTPException(status_code=503, detail=f"Kahve falı servisleri şu anda yanıt veremiyor. {last_detail[:500]}")
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="Görsel analizi zaman aşımına uğradı. Lütfen tekrar dene.") from exc
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail="Gemini görsel yorum servisine şu anda ulaşılamıyor.") from exc



# Durable coffee-reading queue. Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
# in the backend environment, plus the coffee_reading_jobs migration.
import hashlib
import secrets
import uuid
from contextlib import suppress
from io import BytesIO
from starlette.datastructures import Headers
from starlette.datastructures import UploadFile as StarletteUploadFile

SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
COFFEE_QUEUE_TASK: asyncio.Task | None = None

def _supabase_headers(extra: dict[str, str] | None = None) -> dict[str, str]:
    if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
        raise HTTPException(status_code=503, detail="Arka plan fal kuyruğu yapılandırılmadı. Render ortamına SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY eklenmeli.")
    headers = {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
    }
    if extra:
        headers.update(extra)
    return headers

async def _supabase_user(access_token: str, request_timeout: float = 15.0) -> dict[str, Any]:
    if not SUPABASE_URL:
        raise HTTPException(status_code=503, detail="Supabase bağlantısı yapılandırılmadı.")
    async with httpx.AsyncClient(timeout=request_timeout) as client:
        response = await client.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers={"apikey": SUPABASE_SERVICE_ROLE_KEY, "Authorization": f"Bearer {access_token}"},
        )
    if response.status_code >= 400:
        raise HTTPException(status_code=401, detail="Oturum doğrulanamadı. Lütfen yeniden giriş yap.")
    return response.json()

async def _queue_rest(method: str, path: str, **kwargs):
    headers = _supabase_headers(kwargs.pop("headers", None))
    request_timeout = kwargs.pop("request_timeout", 30.0)
    async with httpx.AsyncClient(timeout=request_timeout) as client:
        response = await client.request(method, f"{SUPABASE_URL}/rest/v1/{path}", headers=headers, **kwargs)
    if response.status_code >= 400:
        # Keep the exact upstream failure in Render logs so queue failures are diagnosable.
        print(f"[coffee-queue] Supabase REST {method} {path} failed: HTTP {response.status_code} - {response.text[:1000]}", flush=True)
        raise HTTPException(status_code=502, detail=f"Fal kuyruğu veritabanı hatası ({response.status_code}): {response.text[:500]}")
    return response

async def _queue_worker() -> None:
    """Claim jobs atomically; unfinished jobs remain queued after service restarts."""
    while True:
        try:
            response = await _queue_rest("POST", "rpc/claim_coffee_reading_job", json={})
            jobs = response.json()
            if not jobs:
                await asyncio.sleep(3)
                continue
            job = jobs[0]
            job_id = job["id"]
            try:
                job_images = job.get("images") or []
                uploads = []
                for item in job_images:
                    async with httpx.AsyncClient(timeout=30.0) as client:
                        photo = await client.get(
                            f"{SUPABASE_URL}/storage/v1/object/{item['storage_path']}",
                            headers=_supabase_headers(),
                        )
                    photo.raise_for_status()
                    uploads.append(StarletteUploadFile(
                        file=BytesIO(photo.content),
                        filename=item.get("filename", "coffee-photo.jpg"),
                        headers=Headers({"content-type": item.get("content_type", "image/jpeg")}),
                    ))
                # Never discard a customer's queued fortune because a target time elapsed.
                # Keep processing in the background until a complete reading is produced.
                result = await coffee_reading(
                    images=uploads,
                    image_roles=[item.get("role", "cup_inside") for item in job_images],
                    topic=job.get("topic", "Genel"),
                )
                await _queue_rest(
                    "PATCH", f"coffee_reading_jobs?id=eq.{job_id}",
                    json={"status": "completed", "reading": result["reading"],
                          "notice": result.get("notice", ""), "completed_at": datetime.now(timezone.utc).isoformat(),
                          "updated_at": datetime.now(timezone.utc).isoformat()},
                    headers={"Prefer": "return=minimal"},
                )
                # Save completed signed-in readings into the existing account history table.
                if job.get("user_id"):
                    await _queue_rest(
                        "POST", "coffee_readings",
                        json={"user_id": job["user_id"], "topic": job.get("topic", "Genel"),
                              "interpretation": result["reading"]},
                        headers={"Prefer": "return=minimal"},
                    )
            except Exception as exc:
                error_text = str(exc)[:500]
                await _queue_rest(
                    "PATCH", f"coffee_reading_jobs?id=eq.{job_id}",
                    json={"status": "failed", "error_message": error_text,
                          "updated_at": datetime.now(timezone.utc).isoformat()},
                    headers={"Prefer": "return=minimal"},
                )
        except asyncio.CancelledError:
            raise
        except Exception:
            await asyncio.sleep(5)

@app.on_event("startup")
async def start_coffee_queue_worker():
    global COFFEE_QUEUE_TASK
    if SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY:
        COFFEE_QUEUE_TASK = asyncio.create_task(_queue_worker())

@app.on_event("shutdown")
async def stop_coffee_queue_worker():
    global COFFEE_QUEUE_TASK
    if COFFEE_QUEUE_TASK:
        COFFEE_QUEUE_TASK.cancel()
        with suppress(asyncio.CancelledError):
            await COFFEE_QUEUE_TASK
        COFFEE_QUEUE_TASK = None

@app.post("/api/coffee/jobs")
async def create_coffee_job(
    images: list[UploadFile] = File(...),
    image_roles: list[str] = Form(default=[]),
    topic: str = Form(default="Genel"),
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    if not images or len(images) > 3:
        raise HTTPException(status_code=400, detail="Bir ila üç fincan fotoğrafı yükleyebilirsin.")
    if image_roles and (len(image_roles) != len(images) or any(role not in {"cup_inside", "saucer"} for role in image_roles)):
        raise HTTPException(status_code=400, detail="Her fotoğraf için Tabak veya Fincan içi türünü seç.")
    if not image_roles:
        image_roles = ["cup_inside"] * len(images)
    user = None
    if authorization and authorization.lower().startswith("bearer "):
        user = await _supabase_user(authorization.split(" ", 1)[1])
    guest_token = secrets.token_urlsafe(32) if not user else None
    job_images = []
    job_id = str(uuid.uuid4())
    for index, image in enumerate(images):
        if image.content_type not in {"image/jpeg", "image/png", "image/webp"}:
            raise HTTPException(status_code=415, detail="Lütfen JPG, PNG veya WEBP formatında fotoğraflar yükle.")
        content = await image.read(8 * 1024 * 1024 + 1)
        if not content or len(content) > 8 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Her fotoğraf boş olmamalı ve en fazla 8 MB olabilir.")
        safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", image.filename or f"photo-{index}.jpg")
        storage_path = f"{job_id}/{index}-{safe_name}"
        async with httpx.AsyncClient(timeout=45.0) as client:
            upload = await client.post(
                f"{SUPABASE_URL}/storage/v1/object/coffee-job-photos/{storage_path}",
                headers=_supabase_headers({"Content-Type": image.content_type, "x-upsert": "false"}),
                content=content,
            )
        if upload.status_code >= 400:
            print(f"[coffee-queue] Supabase Storage upload failed: HTTP {upload.status_code} - {upload.text[:1000]}", flush=True)
            raise HTTPException(status_code=502, detail=f"Fotoğraf güvenli alana yüklenemedi ({upload.status_code}): {upload.text[:500]}")
        job_images.append({"storage_path": f"coffee-job-photos/{storage_path}",
                           "filename": safe_name, "content_type": image.content_type,
                           "role": image_roles[index]})
    row = {"id": job_id, "user_id": user.get("id") if user else None,
           "guest_token_hash": hashlib.sha256(guest_token.encode()).hexdigest() if guest_token else None,
           "topic": topic[:80], "status": "queued", "images": job_images}
    await _queue_rest("POST", "coffee_reading_jobs", json=row, headers={"Prefer": "return=minimal"})
    return {"job_id": job_id, "guest_token": guest_token, "status": "queued",
            "message": "Falın sıraya alındı. Hazır olduğunda haber vereceğiz."}

@app.post("/api/coffee/jobs/{job_id}/question")
async def ask_coffee_follow_up(
    job_id: str,
    body: CoffeeFollowUpRequest,
    token: str | None = None,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    """Answer one follow-up question using the completed coffee reading as context."""
    if not re.fullmatch(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", job_id):
        raise HTTPException(status_code=404, detail="Fal bulunamadı.")
    response = await _queue_rest(
        "GET",
        f"coffee_reading_jobs?id=eq.{job_id}&select=id,user_id,guest_token_hash,topic,status,reading,follow_up_question,follow_up_answer",
        request_timeout=1.0,
    )
    rows = response.json()
    if not rows:
        raise HTTPException(status_code=404, detail="Fal bulunamadı.")
    job = rows[0]
    if job.get("user_id"):
        if not authorization or not authorization.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Bu soruyu göndermek için giriş yapmalısın.")
        user = await _supabase_user(authorization.split(" ", 1)[1], request_timeout=1.0)
        if user.get("id") != job["user_id"]:
            raise HTTPException(status_code=403, detail="Bu fal sana ait değil.")
    elif not token or not secrets.compare_digest(
        job.get("guest_token_hash") or "", hashlib.sha256(token.encode()).hexdigest()
    ):
        raise HTTPException(status_code=403, detail="Fal erişim anahtarı geçersiz.")
    if job.get("status") != "completed" or not job.get("reading"):
        raise HTTPException(status_code=409, detail="Önce falının tamamlanmasını bekle.")
    question = body.question.strip()
    if job.get("follow_up_question") and job.get("follow_up_answer"):
        return {
            "question": job.get("follow_up_question"),
            "answer": job.get("follow_up_answer"),
            "used": True,
        }
    if job.get("follow_up_question") and job.get("follow_up_question") != question:
        raise HTTPException(status_code=409, detail="Bu fal için tek soru hakkın var; önceki sorunu kullanmalısın.")
    if not job.get("follow_up_question"):
        # Atomically reserve the single question slot so repeated clicks cannot consume it twice.
        reserved = await _queue_rest(
            "PATCH",
            f"coffee_reading_jobs?id=eq.{job_id}&follow_up_question=is.null&status=eq.completed",
            json={"follow_up_question": question, "updated_at": datetime.now(timezone.utc).isoformat()},
            headers={"Prefer": "return=representation"},
            request_timeout=1.0,
        )
        if not reserved.json():
            raise HTTPException(status_code=409, detail="Bu fal için soru hakkın zaten kullanılmış.")

    prompt = (
        "Sen MACstrology'de kahve falını yorumlayan samimi, dobra, sıcak bir arkadaşsın. "
        "Kullanıcı falını okudu ve şimdi tek bir devam sorusu soruyor. "
        "Yalnızca aşağıdaki tamamlanmış fal yorumunu ve soruyu temel al. "
        "Fal metninde dayanağı olmayan yeni semboller, olaylar veya kullanıcının hayatına dair bilgiler uydurma. "
        "Soruyu doğrudan cevapla; kesin gelecek, garanti veya korkutucu kehanet verme. "
        "Gündelik, doğal Türkçe kullan; 'canım', 'kız', 'balım' gibi hitapları gerektiğinde doğal biçimde kullan. "
        "Güzin Abla taklidi yapma. En fazla 1-2 kısa paragrafla, yaklaşık 35-65 kelimede doğrudan cevap ver. "
        "Bu yorumun geleneksel fal sembollerine dayalı eğlence amaçlı olduğunu unutma.\n\n"
        f"Fal odağı: {job.get('topic') or 'Genel'}\n"
        f"Önceki fal yorumu:\n{job.get('reading')}\n\n"
        f"Kullanıcının tek sorusu:\n{question}"
    )
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("Soru-cevap servisi şu anda kullanılamıyor.")
        answer = ""
        gemini_error = ""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                ai_response = await client.post(
                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
                    headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                    json={
                        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                        "generationConfig": {"temperature": 0.75, "maxOutputTokens": 500},
                    },
                )
            if ai_response.status_code < 400:
                ai_data = ai_response.json()
                parts = ai_data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
                answer = "\\n\\n".join(part.get("text", "") for part in parts if part.get("text")).strip()
            else:
                gemini_error = f"Gemini HTTP {ai_response.status_code}: {ai_response.text[:250]}"
        except httpx.RequestError as gemini_exc:
            gemini_error = f"Gemini bağlantı/zaman aşımı: {str(gemini_exc)[:250]}"

        # If Gemini is unavailable or returns an incomplete answer, try the configured OpenAI fallback.
        if len(answer.split()) < 20:
            openai_key = os.getenv("OPENAI_API_KEY")
            if openai_key:
                try:
                    async with httpx.AsyncClient(timeout=12.0) as client:
                        fallback_response = await client.post(
                            "https://api.openai.com/v1/responses",
                            headers={"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"},
                            json={
                                "model": os.getenv("OPENAI_VISION_MODEL", "gpt-5.4-mini"),
                                "input": prompt,
                                "max_output_tokens": 500,
                            },
                        )
                    if fallback_response.status_code < 400:
                        fallback_data = fallback_response.json()
                        answer = fallback_data.get("output_text", "").strip()
                        if not answer:
                            answer = "\\n\\n".join(
                                item.get("text", "")
                                for output in fallback_data.get("output", [])
                                for item in output.get("content", [])
                                if item.get("type") in {"output_text", "text"} and item.get("text")
                            ).strip()
                    else:
                        raise RuntimeError(f"OpenAI HTTP {fallback_response.status_code}: {fallback_response.text[:250]}")
                except Exception as fallback_exc:
                    print(f"[coffee-follow-up] OpenAI fallback failed for {job_id}: {str(fallback_exc)[:400]}; {gemini_error}", flush=True)
            else:
                print(f"[coffee-follow-up] Gemini unavailable and OPENAI_API_KEY is not configured for {job_id}: {gemini_error}", flush=True)

        if len(answer.split()) < 20:
            raise RuntimeError(f"AI yanıtı tamamlanamadı. {gemini_error[:300]}")
        await _queue_rest(
            "PATCH", f"coffee_reading_jobs?id=eq.{job_id}",
            json={"follow_up_answer": answer, "updated_at": datetime.now(timezone.utc).isoformat()},
            headers={"Prefer": "return=minimal"},
            request_timeout=1.0,
        )
        return {"question": question, "answer": answer, "used": True}
    except Exception as exc:
        print(f"[coffee-follow-up] answer failed for {job_id}: {str(exc)[:500]}", flush=True)
        # Release the reserved slot on failure so the same question can be retried.
        try:
            await _queue_rest(
                "PATCH",
                f"coffee_reading_jobs?id=eq.{job_id}&follow_up_answer=is.null",
                json={"follow_up_question": None, "updated_at": datetime.now(timezone.utc).isoformat()},
                headers={"Prefer": "return=minimal"},
                request_timeout=1.0,
            )
        except Exception as release_exc:
            print(f"[coffee-follow-up] could not release question slot: {str(release_exc)[:300]}", flush=True)
        raise HTTPException(status_code=502, detail="Soruna şu anda cevap veremedim. Aynı soruyu biraz sonra yeniden deneyebilirsin.") from exc


@app.get("/api/coffee/jobs/{job_id}")
async def get_coffee_job(job_id: str, token: str | None = None,
                         authorization: str | None = Header(default=None)) -> dict[str, Any]:
    if not re.fullmatch(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", job_id):
        raise HTTPException(status_code=404, detail="Fal işi bulunamadı.")
    query = f"coffee_reading_jobs?id=eq.{job_id}&select=id,user_id,guest_token_hash,topic,status,reading,notice,error_message,created_at,completed_at,follow_up_question,follow_up_answer"
    response = await _queue_rest("GET", query)
    rows = response.json()
    if not rows:
        raise HTTPException(status_code=404, detail="Fal işi bulunamadı.")
    job = rows[0]
    if job.get("user_id"):
        if not authorization or not authorization.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Bu falı görmek için giriş yapmalısın.")
        user = await _supabase_user(authorization.split(" ", 1)[1])
        if user.get("id") != job["user_id"]:
            raise HTTPException(status_code=403, detail="Bu fal sana ait değil.")
    else:
        if not token or not secrets.compare_digest(
            job.get("guest_token_hash") or "", hashlib.sha256(token.encode()).hexdigest()
        ):
            raise HTTPException(status_code=403, detail="Fal erişim anahtarı geçersiz.")
    return {key: job.get(key) for key in ("id", "topic", "status", "reading", "notice", "error_message", "created_at", "completed_at", "follow_up_question", "follow_up_answer")}


@app.get("/api/moon/calendar")
def moon_calendar(year: int, month: int) -> dict[str, Any]:
    """Return daily lunar phases calculated from Swiss Ephemeris geocentric Sun/Moon longitudes."""
    if year < 1900 or year > 2100 or month < 1 or month > 12:
        raise HTTPException(status_code=422, detail="Geçerli bir yıl ve ay gir.")
    import calendar
    days = calendar.monthrange(year, month)[1]
    rows = []
    for day in range(1, days + 1):
        jd = swe.julday(year, month, day, 12.0, swe.SE_GREG_CAL)
        sun = swe.calc_ut(jd, swe.SE_SUN, swe.FLG_SWIEPH)[0][0]
        moon = swe.calc_ut(jd, swe.SE_MOON, swe.FLG_SWIEPH)[0][0]
        elongation = (moon - sun) % 360.0
        age = elongation / 360.0 * 29.530588853
        phase_index = int((age / 29.530588853) * 8 + 0.5) % 8
        phases = [
            ("Yeni ay", "🌑", "new"),
            ("Hilal büyürken", "🌒", "waxing"),
            ("İlk dördün", "🌓", "waxing"),
            ("Şişkin ay", "🌔", "waxing"),
            ("Dolunay", "🌕", "full"),
            ("Küçülen ay", "🌖", "waning"),
            ("Son dördün", "🌗", "waning"),
            ("İncelen hilal", "🌘", "waning"),
        ]
        name, icon, kind = phases[phase_index]
        rows.append({"date": f"{year:04d}-{month:02d}-{day:02d}", "phase": name, "icon": icon, "kind": kind, "age_days": round(age, 2), "elongation_degrees": round(elongation, 2)})
    return {"year": year, "month": month, "engine": "Swiss Ephemeris 3", "days": rows}
