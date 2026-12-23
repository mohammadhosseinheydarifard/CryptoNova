
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def api_status(request):
    return JsonResponse({
        "success": True,
        "name": "CryptoNova API",
        "version": "1.0.0",
        "message": "Backend is running.",
    })


urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/", api_status, name="api-status"),
    path("api/accounts/", include("accounts.urls")),
    path("api/market/", include("market.urls")),
    path("api/wallet/", include("wallet.urls")),
    path("api/trading/", include("trading.urls")),
]
