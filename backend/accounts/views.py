
import json

from django.contrib.auth import authenticate, login, logout
from config.decorators import api_login_required as login_required
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST

from wallet.models import Wallet


def read_payload(request):
    try:
        return json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return None


@ensure_csrf_cookie
@require_GET
def csrf(request):
    return JsonResponse({
        "success": True,
        "csrfToken": get_token(request),
    })


@require_POST
def register(request):
    payload = read_payload(request)

    if payload is None:
        return JsonResponse(
            {"success": False, "error": "Invalid JSON."},
            status=400,
        )

    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    password = str(payload.get("password", ""))

    if not name or not email or not password:
        return JsonResponse(
            {"success": False, "error": "All fields are required."},
            status=400,
        )

    if len(password) < 8:
        return JsonResponse(
            {"success": False, "error": "Password must contain at least 8 characters."},
            status=400,
        )

    if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
        return JsonResponse(
            {"success": False, "error": "An account with this email already exists."},
            status=409,
        )

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=name[:150],
    )

    Wallet.objects.get_or_create(user=user)

    authenticated_user = authenticate(
        request,
        username=email,
        password=password,
    )

    if authenticated_user is not None:
        login(request, authenticated_user)

    return JsonResponse({
        "success": True,
        "message": "Account created successfully.",
        "user": {
            "id": user.id,
            "name": user.first_name,
            "email": user.email,
        },
    }, status=201)


@require_POST
def login_view(request):
    payload = read_payload(request)

    if payload is None:
        return JsonResponse(
            {"success": False, "error": "Invalid JSON."},
            status=400,
        )

    identifier = str(payload.get("username") or payload.get("email") or "").strip().lower()
    password = str(payload.get("password", ""))
    remember = bool(payload.get("remember", True))

    if not identifier or not password:
        return JsonResponse(
            {"success": False, "error": "Username or email and password are required."},
            status=400,
        )

    user = authenticate(
        request,
        username=identifier,
        password=password,
    )

    if user is None:
        return JsonResponse(
            {"success": False, "error": "Incorrect email or password."},
            status=401,
        )

    login(request, user)

    if remember:
        request.session.set_expiry(60 * 60 * 24 * 14)
    else:
        request.session.set_expiry(0)

    Wallet.objects.get_or_create(user=user)

    return JsonResponse({
        "success": True,
        "message": "Login successful.",
        "user": {
            "id": user.id,
            "name": user.first_name,
            "email": user.email,
        },
    })


@login_required
@require_POST
def update_profile(request):
    payload = read_payload(request)

    if payload is None:
        return JsonResponse(
            {"success": False, "error": "Invalid JSON."},
            status=400,
        )

    name = str(payload.get("name", "")).strip()

    if not name:
        return JsonResponse(
            {"success": False, "error": "Name cannot be empty."},
            status=400,
        )

    request.user.first_name = name[:150]
    request.user.save(update_fields=["first_name"])

    return JsonResponse({
        "success": True,
        "message": "Profile updated successfully.",
        "user": {
            "id": request.user.id,
            "name": request.user.first_name,
            "email": request.user.email,
        },
    })


@require_POST
def logout_view(request):
    logout(request)

    return JsonResponse({
        "success": True,
        "message": "Logged out successfully.",
    })


@require_GET
def me(request):
    if not request.user.is_authenticated:
        return JsonResponse({
            "success": True,
            "authenticated": False,
            "user": None,
        })

    return JsonResponse({
        "success": True,
        "authenticated": True,
        "user": {
            "id": request.user.id,
            "name": request.user.first_name,
            "email": request.user.email,
        },
    })
