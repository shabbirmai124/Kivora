import asyncio
import httpx
import time

from app.core.config import get_settings

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
OVERPASS_URL = "https://overpass-api.de/api/interpreter"
OSM_HEADERS = {"User-Agent": "Kivora/0.2 (contact: shabbirmia520@gmail.com)"}
_nominatim_lock = asyncio.Lock()
_last_nominatim_request = 0.0


async def _wait_for_nominatim_slot() -> None:
    """Keep this process below the public Nominatim one-request-per-second limit."""
    global _last_nominatim_request
    async with _nominatim_lock:
        now = time.monotonic()
        wait_seconds = 1.0 - (now - _last_nominatim_request)
        if wait_seconds > 0:
            await asyncio.sleep(wait_seconds)
        _last_nominatim_request = time.monotonic()


async def geocode_place(query: str, client: httpx.AsyncClient | None = None) -> list[dict]:
    """Resolve global addresses or city names via OpenStreetMap Nominatim (ODbL)."""
    settings = get_settings()

    async def _run(http_client: httpx.AsyncClient) -> list[dict]:
        await _wait_for_nominatim_slot()
        resp = await http_client.get(
            settings.KIVORA_NOMINATIM_URL,
            params={
                "q": query,
                "format": "jsonv2",
                "addressdetails": 1,
                "limit": 5,
            },
            headers=OSM_HEADERS,
        )
        resp.raise_for_status()
        results = []
        for item in resp.json():
            addr = item.get("address", {})
            city = addr.get("city") or addr.get("town") or addr.get("village") or addr.get("state") or ""
            country = addr.get("country") or ""
            results.append(
                {
                    "display_name": item.get("display_name", query),
                    "latitude": float(item["lat"]),
                    "longitude": float(item["lon"]),
                    "city": city,
                    "country": country,
                    "provider": "OpenStreetMap Nominatim",
                    "license": "ODbL",
                }
            )
        return results

    if client is not None:
        return await _run(client)

    async with httpx.AsyncClient(timeout=settings.HTTP_TIMEOUT_SECONDS) as owned_client:
        return await _run(owned_client)


async def fetch_nearby_context(
    lat: float,
    lon: float,
    client: httpx.AsyncClient | None = None,
) -> dict:
    """Query nearby emergency and waterway features within 2km via OpenStreetMap Overpass."""
    query = f"""
    [out:json][timeout:7];
    (
      node["amenity"~"hospital|fire_station|clinic"](around:2000,{lat},{lon});
      way["waterway"~"river|canal|drain|stream"](around:1500,{lat},{lon});
    );
    out count;
    """

    async def _run(http_client: httpx.AsyncClient) -> dict:
        try:
            resp = await http_client.post(
                OVERPASS_URL,
                data={"data": query},
                headers=OSM_HEADERS,
            )
            resp.raise_for_status()
            data = resp.json()
            elements = data.get("elements", [])
            counts = elements[0].get("tags", {}) if elements else {}
            nodes_count = int(counts.get("nodes", 0)) if counts else 0
            ways_count = int(counts.get("ways", 0)) if counts else 0
            return {
                "status": "ok",
                "provider": "OpenStreetMap Overpass",
                "license": "ODbL",
                "emergency_facilities_2km": nodes_count,
                "waterways_1500m": ways_count,
            }
        except Exception as exc:
            return {
                "status": "unavailable",
                "provider": "OpenStreetMap Overpass",
                "license": "ODbL",
                "emergency_facilities_2km": None,
                "waterways_1500m": None,
                "note": f"Overpass query skipped ({type(exc).__name__}).",
            }

    if client is not None:
        return await _run(client)

    async with httpx.AsyncClient(timeout=8.0) as owned_client:
        return await _run(owned_client)
