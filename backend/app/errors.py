"""API error codes: one constant per error an endpoint can return.

Each constant pairs the HTTP status with a short, user-facing message, so a router
raises `HTTPException(*ERROR)` and the OpenAPI document records the status and an
example detail for the generated client.
"""

from dataclasses import dataclass
from http import HTTPStatus


@dataclass(frozen=True)
class ApiError:
    status_code: int
    message: str

    def __iter__(self):
        """Lets a router write `HTTPException(*ERROR)`."""
        return iter((self.status_code, self.message))


EMAIL_ALREADY_REGISTERED = ApiError(
    HTTPStatus.CONFLICT,
    "An account with this email already exists.",
)

WEAK_PASSWORD = ApiError(
    HTTPStatus.UNPROCESSABLE_ENTITY,
    "Password must be at least 10 characters and include an uppercase letter, "
    "a lowercase letter, a number and a symbol.",
)

VERIFICATION_TOKEN_INVALID = ApiError(
    HTTPStatus.BAD_REQUEST,
    "This verification link is invalid, expired, or already used. Request a new one.",
)

INVALID_CREDENTIALS = ApiError(
    HTTPStatus.UNAUTHORIZED,
    "The email or password is incorrect.",
)

EMAIL_NOT_VERIFIED = ApiError(
    HTTPStatus.FORBIDDEN,
    "Verify your email before signing in. You can request a new verification email.",
)

PASSWORD_RESET_TOKEN_INVALID = ApiError(
    HTTPStatus.BAD_REQUEST,
    "This password reset link is invalid, expired, or already used. Request a new one.",
)
