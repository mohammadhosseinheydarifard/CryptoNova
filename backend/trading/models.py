
from django.conf import settings
from django.db import models


class Trade(models.Model):
    BUY = "buy"
    SELL = "sell"

    SIDE_CHOICES = [
        (BUY, "Buy"),
        (SELL, "Sell"),
    ]

    OPEN = "open"
    CLOSED = "closed"

    STATUS_CHOICES = [
        (OPEN, "Open"),
        (CLOSED, "Closed"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="demo_trades",
    )
    coin_id = models.CharField(max_length=100)
    symbol = models.CharField(max_length=20)
    side = models.CharField(max_length=10, choices=SIDE_CHOICES)
    quantity = models.DecimalField(max_digits=28, decimal_places=12)
    entry_price = models.DecimalField(max_digits=24, decimal_places=8)
    exit_price = models.DecimalField(
        max_digits=24,
        decimal_places=8,
        null=True,
        blank=True,
    )
    profit_loss = models.DecimalField(
        max_digits=24,
        decimal_places=8,
        null=True,
        blank=True,
    )
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default=OPEN,
    )
    opened_at = models.DateTimeField(auto_now_add=True)
    closed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-opened_at"]

    def __str__(self):
        return f"{self.side.upper()} {self.quantity} {self.symbol}"


class Prediction(models.Model):
    UP = "up"
    DOWN = "down"
    DIRECTION_CHOICES = [(UP, "Up"), (DOWN, "Down")]

    PENDING = "pending"
    WIN = "win"
    LOSE = "lose"
    CANCELLED = "cancelled"
    STATUS_CHOICES = [(PENDING, "Pending"), (WIN, "Win"), (LOSE, "Lose"), (CANCELLED, "Cancelled")]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="predictions")
    coin_id = models.CharField(max_length=100)
    symbol = models.CharField(max_length=20)
    direction = models.CharField(max_length=10, choices=DIRECTION_CHOICES)
    entry_price = models.DecimalField(max_digits=24, decimal_places=8)
    exit_price = models.DecimalField(max_digits=24, decimal_places=8, null=True, blank=True)
    horizon_minutes = models.PositiveIntegerField(default=60)
    reward = models.DecimalField(max_digits=20, decimal_places=8, default=100)
    currency = models.CharField(max_length=10, default="USDT")
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default=PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
    resolves_at = models.DateTimeField()
    settled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.symbol} {self.direction} @ {self.entry_price} -> {self.status}"
