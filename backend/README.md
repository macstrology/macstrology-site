# MACstrology Ephemeris API

This backend is the first real astronomy layer for MACstrology. It uses Swiss Ephemeris 3 through the official Python binding.

## License

This project is distributed under **GNU AGPL-3.0-or-later** while using the AGPL edition of Swiss Ephemeris. If this software is made available as a network service, AGPL source-offer and corresponding-source obligations apply. Review the complete license and obtain legal advice before commercial launch. A later move to the Swiss Ephemeris Professional License requires a valid license contract and payment; it does not automatically relicense unrelated code.

## Run locally

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Health: http://127.0.0.1:8000/health  
Interactive API docs: http://127.0.0.1:8000/docs

## Endpoints

- `GET /health`
- `POST /api/chart`: natal chart planetary positions, ascendant, midheaven and house cusps.
- `POST /api/sky/today`: current or supplied UTC planetary positions and Moon phase angle.

Example natal chart request:

```json
{
  "birth_datetime": "1998-05-20T14:30:00+03:00",
  "latitude": 37.9144,
  "longitude": 40.2306,
  "house_system": "P"
}
```

Supported house-system codes are those accepted by Swiss Ephemeris. The default is Placidus (`P`). The API requires a timezone-aware birth datetime and geographic coordinates. City-name lookup and timezone inference are deliberately not guessed; they will be added as a separate, validated input layer.

## Important

The Netlify site is static hosting and cannot execute this Python API itself. The backend must be deployed to a Python-capable host and its HTTPS URL configured in the frontend before live chart calculations are available. No placeholder calculation is presented as a real natal chart.
