
from django.contrib import admin

from .models import Trade


@admin.register(Trade)
class TradeAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "symbol",
        "side",
        "quantity",
        "entry_price",
        "status",
        "opened_at",
    )
    list_filter = ("side", "status", "symbol")
    search_fields = ("user__username", "user__email", "symbol", "coin_id")
    readonly_fields = ("opened_at", "closed_at")
