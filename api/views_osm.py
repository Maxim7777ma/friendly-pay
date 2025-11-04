# app/views_osm.py
import time
from urllib.parse import urlencode

import httpx
from django.conf import settings
from django.utils.text import slugify
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

# ===== Конфиг из settings =====
CFG = settings.FRIENDLYPAY
NOMINATIM_URL = CFG["NOMINATIM_URL"]           # напр. "https://nominatim.openstreetmap.org/search"
OSRM_URL      = CFG["OSRM_URL"]                # напр. "https://router.project-osrm.org/route/v1/driving"
GEO_TTL       = CFG["GEO_TTL"]                 # сек., напр. 6*60*60
ROUTE_TTL     = CFG["ROUTE_TTL"]               # сек., напр. 6*60*60

UA = f'{CFG["APP_NAME"]}/{CFG["APP_VERSION"]} ({CFG["APP_URL"]}; {CFG["CONTACT_EMAIL"]})'


# ===== Безопасные обёртки над кэшем (не валят код при падении Redis) =====
from django.core.cache import cache

def cache_safe_get(key, default=None):
    try:
        return cache.get(key)
    except Exception:
        return default

def cache_safe_set(key, value, ttl=None):
    try:
        cache.set(key, value, ttl)
    except Exception:
        pass


# ===== Синхронный HTTP helper с лёгким backoff =====
def http_get_json(url: str, headers: dict | None = None, max_retries: int = 2, timeout: float = 10.0):
    """
    Синхронный GET с JSON + уважение 429/503 + небольшой экспоненциальный бэкофф.
    """
    headers = {"Accept": "application/json", **(headers or {})}
    with httpx.Client(timeout=timeout, headers=headers) as client:
        attempt = 0
        while True:
            try:
                r = client.get(url)
                # уважаем Retry-After
                if r.status_code in (429, 503) and attempt < max_retries:
                    ra = r.headers.get("Retry-After")
                    try:
                        wait = float(ra) if ra else (0.4 * (2 ** attempt) + 0.3 * attempt)
                    except Exception:
                        wait = 0.4 * (2 ** attempt) + 0.3 * attempt
                    time.sleep(min(max(wait, 0.0), 5.0))
                    attempt += 1
                    continue

                r.raise_for_status()
                return r.json()

            except httpx.HTTPStatusError:
                if attempt < max_retries:
                    time.sleep(min(0.4 * (2 ** attempt) + 0.3 * attempt, 5.0))
                    attempt += 1
                    continue
                raise


# ===== Простой токен-бакет per-IP per-view (через кэш) =====
def token_bucket_allow(key: str, rps: float, burst: int) -> bool:
    """
    key: уникальный ключ (например "tb:geo:1.2.3.4")
    rps: скорость пополнения (токенов/сек)
    burst: максимальный размер ведра
    """
    now = time.time()
    data = cache_safe_get(key) or {"tokens": float(burst), "ts": now}
    elapsed = max(0.0, now - data["ts"])
    data["tokens"] = min(float(burst), data["tokens"] + elapsed * float(rps))
    data["ts"] = now

    if data["tokens"] >= 1.0:
        data["tokens"] -= 1.0
        cache_safe_set(key, data, 60)  # состояние ведра храним 60 сек
        return True

    cache_safe_set(key, data, 60)
    return False


def client_ip(request) -> str:
    xf = request.META.get("HTTP_X_FORWARDED_FOR")
    if xf:
        return xf.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "0.0.0.0")


# ===== /api/geocode/ =====
class GeocodeProxy(APIView):
    """
    GET /api/geocode/?q=&lang=&limit=
    Возвращает: [{"label": "...", "lat": float, "lon": float}, ...]
    """
    # публичная ручка: не трогаем аутентификацию/сессию
    authentication_classes = []
    permission_classes = [AllowAny]

    GEO_RPS   = 1.0   # безопасно для Nominatim
    GEO_BURST = 2

    def get(self, request):
        q = (request.query_params.get("q") or "").strip()
        if len(q) < 3:
            return Response([], status=status.HTTP_200_OK)

        lang = (request.query_params.get("lang") or "en")[:2]
        try:
            limit = min(int(request.query_params.get("limit") or 5), 7)
        except ValueError:
            limit = 5

        # кэш на уровне бэка (мягкий)
        key = f"geo:{lang}:{limit}:{slugify(q)[:140]}"
        cached = cache_safe_get(key)
        if cached is not None:
            return Response(cached, headers={"Cache-Control": f"public, max-age={GEO_TTL}"})

        # троттлинг по IP
        ip = client_ip(request)
        if not token_bucket_allow(f"tb:geo:{ip}", self.GEO_RPS, self.GEO_BURST):
            return Response({"detail": "Too Many Requests"}, status=status.HTTP_429_TOO_MANY_REQUESTS)

        # запрос к Nominatim (обязательно email в query, корректный UA)
        params = {
            "q": q,
            "format": "jsonv2",
            "addressdetails": "0",
            "limit": str(limit),
            "accept-language": lang,
            "email": CFG["CONTACT_EMAIL"],
        }
        url = f"{NOMINATIM_URL}?{urlencode(params)}"

        try:
            data = http_get_json(url, headers={"User-Agent": UA}, max_retries=2)
        except Exception as e:
            # Бэкенд не падает из-за внешних сервисов
            return Response({"error": str(e)}, status=status.HTTP_502_BAD_GATEWAY)

        arr = [
            {
                "label": item.get("display_name"),
                "lat": float(item.get("lat", 0.0)),
                "lon": float(item.get("lon", 0.0)),
            }
            for item in (data or [])
        ]

        cache_safe_set(key, arr, GEO_TTL)
        return Response(arr, headers={"Cache-Control": f"public, max-age={GEO_TTL}"})


# ===== /api/route/ =====
class RouteProxy(APIView):
    """
    GET /api/route/?coords=lon,lat;lon,lat;...
    Возвращает: {"routes": [{"distance": <meters>}]}
    """
    authentication_classes = []
    permission_classes = [AllowAny]

    RT_RPS   = 3.0
    RT_BURST = 3

    def get(self, request):
        coords = (request.query_params.get("coords") or "").strip()
        parts = [p.strip() for p in coords.split(";") if p.strip()]
        if len(parts) < 2:
            return Response({"routes": [{"distance": 0}]})

        if len(parts) > 25:
            return Response({"error": "too many points (<=25)"}, status=status.HTTP_400_BAD_REQUEST)

        # нормализуем координаты до 5 знаков после запятой (стабильность кэша)
        norm = []
        for p in parts:
            try:
                lon_s, lat_s = p.split(",", 1)
                lon, lat = float(lon_s), float(lat_s)
            except Exception:
                return Response({"error": "bad coords"}, status=status.HTTP_400_BAD_REQUEST)
            norm.append(f"{lon:.5f},{lat:.5f}")
        norm_str = ";".join(norm)

        key = f"route:{norm_str}"
        cached = cache_safe_get(key)
        if cached is not None:
            return Response(cached, headers={"Cache-Control": f"public, max-age={ROUTE_TTL}"})

        ip = client_ip(request)
        if not token_bucket_allow(f"tb:route:{ip}", self.RT_RPS, self.RT_BURST):
            return Response({"detail": "Too Many Requests"}, status=status.HTTP_429_TOO_MANY_REQUESTS)

        # один запрос к OSRM на весь путь
        url = f"{OSRM_URL}/{norm_str}?overview=false&steps=false&annotations=distance"

        try:
            data = http_get_json(url, headers={"User-Agent": UA}, max_retries=1)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_502_BAD_GATEWAY)

        # достаём дистанцию безопасно
        try:
            dist = float(data.get("routes", [{}])[0].get("distance", 0.0))
        except Exception:
            dist = 0.0

        out = {"routes": [{"distance": dist}]}
        cache_safe_set(key, out, ROUTE_TTL)
        return Response(out, headers={"Cache-Control": f"public, max-age={ROUTE_TTL}"})
