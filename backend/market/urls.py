
from django.urls import path

from . import views


app_name = "market"

urlpatterns = [
    path("coins/", views.coin_list, name="coin-list"),
    path("coins/<str:coin_id>/", views.coin_detail, name="coin-detail"),
    path("coins/<str:coin_id>/chart/", views.coin_chart, name="coin-chart"),
    path("coins/<str:coin_id>/ohlc/", views.coin_ohlc, name="coin-ohlc"),
    path("status/", views.market_status, name="market-status"),
]
