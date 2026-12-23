
import requests

from django.conf import settings
from django.core.cache import cache
from django.http import JsonResponse
from django.views.decorators.http import require_GET


COINGECKO_BASE_URL = "https://api.coingecko.com/api/v3"


def coingecko_headers():
    headers = {"accept": "application/json"}

    if settings.COINGECKO_API_KEY:
        headers["x-cg-demo-api-key"] = settings.COINGECKO_API_KEY

    return headers


def get_market_coins():
    response = requests.get(
        f"{COINGECKO_BASE_URL}/coins/markets",
        params={
            "vs_currency": "usd",
            "order": "market_cap_desc",
            "per_page": 200,
            "page": 1,
            "sparkline": "true",
            "price_change_percentage": "24h",
        },
        headers=coingecko_headers(),
        timeout=20,
    )
    response.raise_for_status()
    payload = response.json()

    if not isinstance(payload, list):
        raise ValueError("CoinGecko returned an invalid market payload.")

    return payload


@require_GET
def coin_list(request):
    cached = cache.get("cryptonova_market_200")

    if cached is not None:
        return JsonResponse({
            "success": True,
            "source": "coingecko",
            "count": len(cached),
            "data": cached,
        })

    try:
        coins = get_market_coins()
        cache.set("cryptonova_market_200", coins, 60)

        return JsonResponse({
            "success": True,
            "source": "coingecko",
            "count": len(coins),
            "data": coins,
        })

    except (requests.RequestException, ValueError) as exc:
        return JsonResponse(
            {
                "success": False,
                "error": "Unable to retrieve market data from CoinGecko.",
                "detail": str(exc),
            },
            status=502,
        )


@require_GET
def coin_detail(request, coin_id):
    cache_key = f"cryptonova_coin_{coin_id}"
    cached = cache.get(cache_key)

    if cached is not None:
        return JsonResponse({"success": True, "data": cached})

    try:
        response = requests.get(
            f"{COINGECKO_BASE_URL}/coins/{coin_id}",
            params={
                "localization": "false",
                "tickers": "false",
                "market_data": "true",
                "community_data": "false",
                "developer_data": "false",
                "sparkline": "true",
            },
            headers=coingecko_headers(),
            timeout=15,
        )
        response.raise_for_status()

        coin = response.json()
        cache.set(cache_key, coin, 120)

        return JsonResponse({"success": True, "data": coin})

    except requests.RequestException as exc:
        return JsonResponse(
            {
                "success": False,
                "error": "Unable to retrieve coin details.",
                "detail": str(exc),
            },
            status=502,
        )


@require_GET
def coin_chart(request, coin_id):
    allowed_days = {"1": "1", "7": "7", "14": "14", "30": "30", "90": "90", "365": "365"}
    days = request.GET.get("days", "1")

    if days not in allowed_days:
        return JsonResponse(
            {"success": False, "error": "Unsupported chart range."},
            status=400,
        )

    cache_key = f"cryptonova_chart_{coin_id}_{days}"
    cached = cache.get(cache_key)

    if cached is not None:
        return JsonResponse({"success": True, "data": cached})

    try:
        response = requests.get(
            f"{COINGECKO_BASE_URL}/coins/{coin_id}/market_chart",
            params={
                "vs_currency": "usd",
                "days": allowed_days[days],
            },
            headers=coingecko_headers(),
            timeout=20,
        )
        response.raise_for_status()

        chart_data = response.json()
        cache.set(cache_key, chart_data, 180)

        return JsonResponse({
            "success": True,
            "data": chart_data,
        })

    except requests.RequestException as exc:
        return JsonResponse(
            {
                "success": False,
                "error": "Unable to retrieve historical chart data.",
                "detail": str(exc),
            },
            status=502,
        )


@require_GET
def market_status(request):
    return JsonResponse({
        "success": True,
        "provider": "CoinGecko",
        "api_key_configured": bool(settings.COINGECKO_API_KEY),
        "market_cache_seconds": 60,
    })


@require_GET
def coin_ohlc(request, coin_id):
    allowed_days = {"1", "7", "14", "30", "90", "180", "365"}
    days = request.GET.get("days", "1")

    if days not in allowed_days:
        return JsonResponse(
            {"success": False, "error": "Unsupported OHLC range."},
            status=400,
        )

    cache_key = f"cryptonova_ohlc_{coin_id}_{days}"
    cached = cache.get(cache_key)
    if cached is not None:
        return JsonResponse({"success": True, "data": cached})

    try:
        response = requests.get(
            f"{COINGECKO_BASE_URL}/coins/{coin_id}/ohlc",
            params={"vs_currency": "usd", "days": days},
            headers=coingecko_headers(),
            timeout=20,
        )
        response.raise_for_status()
        candles = response.json()

        if not isinstance(candles, list):
            raise ValueError("CoinGecko returned an invalid OHLC payload.")

        cache.set(cache_key, candles, 180)
        return JsonResponse({
            "success": True,
            "count": len(candles),
            "data": candles,
        })

    except (requests.RequestException, ValueError) as exc:
        return JsonResponse(
            {
                "success": False,
                "error": "Unable to retrieve historical candlestick data.",
                "detail": str(exc),
            },
            status=502,
        )
