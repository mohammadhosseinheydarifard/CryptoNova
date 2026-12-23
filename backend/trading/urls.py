
from django.urls import path

from . import views


app_name = "trading"

urlpatterns = [
    path("", views.trade_dashboard, name="dashboard"),
    path("create/", views.create_trade, name="create"),
    path("close/<int:trade_id>/", views.close_trade, name="close"),
    path("predictions/", views.list_predictions, name="predictions"),
    path("predictions/create/", views.create_prediction, name="prediction-create"),
    path("predictions/settle/<int:prediction_id>/", views.settle_prediction, name="prediction-settle"),
]
