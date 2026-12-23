
from django.urls import path

from . import views


app_name = "wallet"

urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("transactions/", views.transaction_history, name="transactions"),
    path("transactions/create/", views.create_transaction, name="create-transaction"),
]
