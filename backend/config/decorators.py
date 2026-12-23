
from functools import wraps

from django.http import JsonResponse


def api_login_required(view_func):
    @wraps(view_func)
    def wrapped(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse(
                {
                    "success": False,
                    "error": "Authentication required.",
                },
                status=401,
            )

        return view_func(request, *args, **kwargs)

    return wrapped
