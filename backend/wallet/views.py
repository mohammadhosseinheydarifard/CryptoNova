
import json
from decimal import Decimal, InvalidOperation

from config.decorators import api_login_required as login_required
from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_POST

from .models import Wallet, WalletTransaction


def get_wallet_for_user(user):
    wallet, _ = Wallet.objects.get_or_create(user=user)
    return wallet


@login_required
@require_GET
def dashboard(request):
    wallet = get_wallet_for_user(request.user)

    recent_transactions = [
        {
            "id": item.id,
            "type": item.transaction_type,
            "amount": str(item.amount),
            "currency": item.currency,
            "status": item.status,
            "description": item.description,
            "created_at": item.created_at.isoformat(),
        }
        for item in wallet.transactions.all()[:20]
    ]

    return JsonResponse({
        "success": True,
        "wallet": {
            "balance": str(wallet.balance),
            "currency": wallet.currency,
        },
        "transactions": recent_transactions,
    })


@login_required
@require_POST
def create_transaction(request):
    try:
        payload = json.loads(request.body or "{}")
        amount = Decimal(str(payload.get("amount", "0")))
        action = payload.get("type", "").lower()

    except (json.JSONDecodeError, InvalidOperation, TypeError):
        return JsonResponse(
            {"success": False, "error": "Invalid request data."},
            status=400,
        )

    if not amount.is_finite() or amount <= 0:
        return JsonResponse(
            {"success": False, "error": "Amount must be greater than zero."},
            status=400,
        )

    if amount > Decimal("100000"):
        return JsonResponse(
            {"success": False, "error": "Transaction limit exceeded."},
            status=400,
        )

    if action not in ("deposit", "withdrawal"):
        return JsonResponse(
            {"success": False, "error": "Unsupported transaction type."},
            status=400,
        )

    with transaction.atomic():
        wallet = get_wallet_for_user(request.user)
        wallet = Wallet.objects.select_for_update().get(pk=wallet.pk)

        if action == "withdrawal" and wallet.balance < amount:
            return JsonResponse(
                {"success": False, "error": "Insufficient balance."},
                status=400,
            )

        if action == "deposit":
            wallet.balance += amount
        else:
            wallet.balance -= amount

        wallet.save(update_fields=["balance", "updated_at"])

        record = WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type=action,
            amount=amount,
            currency=wallet.currency,
            status=WalletTransaction.COMPLETED,
            description="Simulated demo wallet transaction",
        )

    return JsonResponse({
        "success": True,
        "wallet": {
            "balance": str(wallet.balance),
            "currency": wallet.currency,
        },
        "transaction": {
            "id": record.id,
            "type": record.transaction_type,
            "amount": str(record.amount),
            "status": record.status,
            "created_at": record.created_at.isoformat(),
        },
    })


@login_required
@require_GET
def transaction_history(request):
    wallet = get_wallet_for_user(request.user)

    records = [
        {
            "id": item.id,
            "type": item.transaction_type,
            "amount": str(item.amount),
            "currency": item.currency,
            "status": item.status,
            "description": item.description,
            "created_at": item.created_at.isoformat(),
        }
        for item in wallet.transactions.all()[:100]
    ]

    return JsonResponse({
        "success": True,
        "count": len(records),
        "transactions": records,
    })
