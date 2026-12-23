
import json
from decimal import Decimal, InvalidOperation

import requests

from django.conf import settings
from config.decorators import api_login_required as login_required
from django.db import transaction
from django.http import JsonResponse
from datetime import timedelta

from django.utils import timezone
from django.views.decorators.http import require_GET, require_POST

from wallet.models import Wallet, WalletTransaction
from .models import Trade, Prediction


COINGECKO_BASE_URL = "https://api.coingecko.com/api/v3"


def get_coin_price(coin_id):
    headers = {"accept": "application/json"}

    if settings.COINGECKO_API_KEY:
        headers["x-cg-demo-api-key"] = settings.COINGECKO_API_KEY

    response = requests.get(
        f"{COINGECKO_BASE_URL}/simple/price",
        params={
            "ids": coin_id,
            "vs_currencies": "usd",
        },
        headers=headers,
        timeout=12,
    )
    response.raise_for_status()

    data = response.json()
    price = data.get(coin_id, {}).get("usd")

    if price is None:
        raise ValueError("Price not found for this asset.")

    return Decimal(str(price))


def trade_to_dict(item):
    return {
        "id": item.id,
        "coin_id": item.coin_id,
        "symbol": item.symbol,
        "side": item.side,
        "quantity": str(item.quantity),
        "entry_price": str(item.entry_price),
        "exit_price": str(item.exit_price) if item.exit_price is not None else None,
        "profit_loss": str(item.profit_loss) if item.profit_loss is not None else None,
        "status": item.status,
        "opened_at": item.opened_at.isoformat(),
        "closed_at": item.closed_at.isoformat() if item.closed_at else None,
    }


@login_required
@require_GET
def trade_dashboard(request):
    wallet, _ = Wallet.objects.get_or_create(user=request.user)

    trades = [
        trade_to_dict(item)
        for item in Trade.objects.filter(user=request.user)[:100]
    ]

    return JsonResponse({
        "success": True,
        "balance": str(wallet.balance),
        "currency": wallet.currency,
        "trades": trades,
    })


@login_required
@require_POST
def create_trade(request):
    try:
        payload = json.loads(request.body or "{}")

        coin_id = str(payload.get("coin_id", "")).strip().lower()
        symbol = str(payload.get("symbol", "")).strip().upper()
        side = str(payload.get("side", "")).strip().lower()
        quantity = Decimal(str(payload.get("quantity", "0")))

    except (json.JSONDecodeError, InvalidOperation, TypeError):
        return JsonResponse(
            {"success": False, "error": "Invalid trade data."},
            status=400,
        )

    if not coin_id or not symbol or len(coin_id) > 100 or len(symbol) > 20:
        return JsonResponse(
            {"success": False, "error": "Invalid asset."},
            status=400,
        )

    if side not in (Trade.BUY, Trade.SELL):
        return JsonResponse(
            {"success": False, "error": "Side must be buy or sell."},
            status=400,
        )

    if not quantity.is_finite() or quantity <= 0:
        return JsonResponse(
            {"success": False, "error": "Quantity must be greater than zero."},
            status=400,
        )

    if quantity > Decimal("100000000"):
        return JsonResponse(
            {"success": False, "error": "Quantity limit exceeded."},
            status=400,
        )

    try:
        price = get_coin_price(coin_id)
    except (requests.RequestException, ValueError, KeyError):
        return JsonResponse(
            {"success": False, "error": "Could not retrieve the current asset price."},
            status=502,
        )

    total = quantity * price

    with transaction.atomic():
        wallet, _ = Wallet.objects.get_or_create(user=request.user)
        wallet = Wallet.objects.select_for_update().get(pk=wallet.pk)

        if side == Trade.BUY:
            if wallet.balance < total:
                return JsonResponse(
                    {"success": False, "error": "Insufficient demo balance."},
                    status=400,
                )
            wallet.balance -= total
        else:
            # A demo short position credits the simulated sale proceeds.
            wallet.balance += total

        wallet.save(update_fields=["balance", "updated_at"])

        trade = Trade.objects.create(
            user=request.user,
            coin_id=coin_id,
            symbol=symbol,
            side=side,
            quantity=quantity,
            entry_price=price,
        )

        WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type=(
                WalletTransaction.WITHDRAWAL
                if side == Trade.BUY
                else WalletTransaction.DEPOSIT
            ),
            amount=total,
            currency=wallet.currency,
            status=WalletTransaction.COMPLETED,
            description=f"Demo trade opened: {side.upper()} {symbol}",
        )

    return JsonResponse({
        "success": True,
        "trade": trade_to_dict(trade),
        "balance": str(wallet.balance),
    })


@login_required
@require_POST
def close_trade(request, trade_id):
    with transaction.atomic():
        try:
            trade = Trade.objects.select_for_update().get(
                id=trade_id,
                user=request.user,
                status=Trade.OPEN,
            )
        except Trade.DoesNotExist:
            return JsonResponse(
                {"success": False, "error": "Open trade not found."},
                status=404,
            )

        try:
            exit_price = get_coin_price(trade.coin_id)
        except (requests.RequestException, ValueError, KeyError):
            return JsonResponse(
                {"success": False, "error": "Could not retrieve the current asset price."},
                status=502,
            )

        wallet, _ = Wallet.objects.get_or_create(user=request.user)
        wallet = Wallet.objects.select_for_update().get(pk=wallet.pk)

        if trade.side == Trade.BUY:
            proceeds = trade.quantity * exit_price
            profit_loss = trade.quantity * (exit_price - trade.entry_price)
            wallet.balance += proceeds
            transaction_type = WalletTransaction.DEPOSIT
        else:
            cost = trade.quantity * exit_price
            profit_loss = trade.quantity * (trade.entry_price - exit_price)

            if wallet.balance < cost:
                return JsonResponse(
                    {
                        "success": False,
                        "error": "Insufficient demo balance to close this short position.",
                    },
                    status=400,
                )

            wallet.balance -= cost
            transaction_type = WalletTransaction.WITHDRAWAL

        wallet.save(update_fields=["balance", "updated_at"])

        trade.exit_price = exit_price
        trade.profit_loss = profit_loss
        trade.status = Trade.CLOSED
        trade.closed_at = timezone.now()
        trade.save(
            update_fields=[
                "exit_price",
                "profit_loss",
                "status",
                "closed_at",
            ]
        )

        WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type=transaction_type,
            amount=trade.quantity * exit_price,
            currency=wallet.currency,
            status=WalletTransaction.COMPLETED,
            description=f"Demo trade closed: {trade.symbol}",
        )

    return JsonResponse({
        "success": True,
        "trade": trade_to_dict(trade),
        "balance": str(wallet.balance),
    })


# ---------------------------------------------------------------------------
# Simulated price predictions. NOT real money. Reward is virtual USDT.
# ---------------------------------------------------------------------------

def prediction_to_dict(item):
    return {
        "id": item.id,
        "coin_id": item.coin_id,
        "symbol": item.symbol,
        "direction": item.direction,
        "entry_price": str(item.entry_price),
        "exit_price": str(item.exit_price) if item.exit_price is not None else None,
        "horizon_minutes": item.horizon_minutes,
        "reward": str(item.reward),
        "currency": item.currency,
        "status": item.status,
        "created_at": item.created_at.isoformat(),
        "resolves_at": item.resolves_at.isoformat(),
        "settled_at": item.settled_at.isoformat() if item.settled_at else None,
        "resolvable": timezone.now() >= item.resolves_at and item.status == Prediction.PENDING,
    }


@login_required
@require_GET
def list_predictions(request):
    records = [prediction_to_dict(item) for item in Prediction.objects.filter(user=request.user)[:100]]
    return JsonResponse({"success": True, "count": len(records), "predictions": records})


@login_required
@require_POST
def create_prediction(request):
    try:
        payload = json.loads(request.body or "{}")
        coin_id = str(payload.get("coin_id", "")).strip().lower()
        symbol = str(payload.get("symbol", "")).strip().upper()
        direction = str(payload.get("direction", "")).strip().lower()
        horizon_minutes = int(payload.get("horizon_minutes", 60))
    except (json.JSONDecodeError, TypeError, ValueError):
        return JsonResponse({"success": False, "error": "Invalid prediction data."}, status=400)

    if not coin_id or not symbol or len(coin_id) > 100 or len(symbol) > 20:
        return JsonResponse({"success": False, "error": "Invalid asset."}, status=400)
    if direction not in (Prediction.UP, Prediction.DOWN):
        return JsonResponse({"success": False, "error": "Direction must be up or down."}, status=400)
    if horizon_minutes < 1 or horizon_minutes > 10080:
        return JsonResponse({"success": False, "error": "horizon_minutes must be 1-10080."}, status=400)

    try:
        price = get_coin_price(coin_id)
    except (requests.RequestException, ValueError, KeyError):
        return JsonResponse({"success": False, "error": "Could not retrieve the current asset price."}, status=502)

    item = Prediction.objects.create(
        user=request.user,
        coin_id=coin_id,
        symbol=symbol,
        direction=direction,
        entry_price=price,
        horizon_minutes=horizon_minutes,
        resolves_at=timezone.now() + timedelta(minutes=horizon_minutes),
    )
    return JsonResponse({"success": True, "prediction": prediction_to_dict(item)}, status=201)


@login_required
@require_POST
def settle_prediction(request, prediction_id):
    with transaction.atomic():
        try:
            item = Prediction.objects.select_for_update().get(id=prediction_id, user=request.user)
        except Prediction.DoesNotExist:
            return JsonResponse({"success": False, "error": "Prediction not found."}, status=404)

        if item.status != Prediction.PENDING:
            return JsonResponse({"success": True, "settled": False, "prediction": prediction_to_dict(item)})

        if timezone.now() < item.resolves_at:
            return JsonResponse({"success": True, "settled": False, "prediction": prediction_to_dict(item)})

        try:
            exit_price = get_coin_price(item.coin_id)
        except (requests.RequestException, ValueError, KeyError):
            return JsonResponse({"success": False, "error": "Could not retrieve the current asset price."}, status=502)

        if item.direction == Prediction.UP:
            won = exit_price > item.entry_price
        else:
            won = exit_price < item.entry_price

        item.exit_price = exit_price
        item.status = Prediction.WIN if won else Prediction.LOSE
        item.settled_at = timezone.now()
        item.save(update_fields=["exit_price", "status", "settled_at"])

        if won:
            wallet, _ = Wallet.objects.get_or_create(user=request.user)
            wallet = Wallet.objects.select_for_update().get(pk=wallet.pk)
            wallet.balance += item.reward
            wallet.save(update_fields=["balance", "updated_at"])
            WalletTransaction.objects.create(
                wallet=wallet,
                transaction_type=WalletTransaction.DEPOSIT,
                amount=item.reward,
                currency=wallet.currency,
                status=WalletTransaction.COMPLETED,
                description=f"Prediction reward: {item.symbol} {item.direction}",
            )

    return JsonResponse({"success": True, "settled": True, "won": won, "reward": str(item.reward) if won else "0", "prediction": prediction_to_dict(item)})
