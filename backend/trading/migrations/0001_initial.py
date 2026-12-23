from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Trade",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("coin_id", models.CharField(max_length=100)),
                ("symbol", models.CharField(max_length=20)),
                ("side", models.CharField(choices=[("buy", "Buy"), ("sell", "Sell")], max_length=10)),
                ("quantity", models.DecimalField(decimal_places=12, max_digits=28)),
                ("entry_price", models.DecimalField(decimal_places=8, max_digits=24)),
                ("exit_price", models.DecimalField(blank=True, decimal_places=8, max_digits=24, null=True)),
                ("profit_loss", models.DecimalField(blank=True, decimal_places=8, max_digits=24, null=True)),
                ("status", models.CharField(choices=[("open", "Open"), ("closed", "Closed")], default="open", max_length=10)),
                ("opened_at", models.DateTimeField(auto_now_add=True)),
                ("closed_at", models.DateTimeField(blank=True, null=True)),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="demo_trades", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-opened_at"]},
        ),
    ]
