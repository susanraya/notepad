"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

import re

from pydantic import field_validator

from app.api_model import ApiModel

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _validated_email(value: str) -> str:
    value = value.strip()
    if not _EMAIL_RE.match(value):
        raise ValueError("Enter a valid email address.")
    return value


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class RegisterRequest(ApiModel):
    """What the registration form submits: an email and a plaintext password.

    The password is never stored as submitted (NFR-001): the route hashes it before
    it reaches the database.
    """

    email: str
    password: str

    @field_validator("email")
    @classmethod
    def _well_formed(cls, value: str) -> str:
        return _validated_email(value)


class RegisterResponse(ApiModel):
    """Confirms the new account and that it is not usable yet (AC-001)."""

    id: str
    email: str
    message: str = "Account created. Check your email to verify it before you sign in."


class VerifyEmailRequest(ApiModel):
    """The token carried by the link sent in the verification email (AC-005, AC-006)."""

    token: str


class VerifyEmailResponse(ApiModel):
    """Confirms the account is now verified and usable (AC-005)."""

    email: str
    message: str = "Your email is verified. You can now sign in."


class ResendVerificationRequest(ApiModel):
    """The address to send a fresh verification link to (AC-006)."""

    email: str

    @field_validator("email")
    @classmethod
    def _well_formed(cls, value: str) -> str:
        return _validated_email(value)


class ResendVerificationResponse(ApiModel):
    """Always the same shape, whether or not the address has an account (AC-006).

    Telling the caller whether the address exists would let anyone probe the user
    list, so the response never varies with the account's state.
    """

    message: str = "If an account with that email exists, a verification email has been sent."


class PasswordResetRequest(ApiModel):
    """The address to send a password reset link to (AC-010)."""

    email: str

    @field_validator("email")
    @classmethod
    def _well_formed(cls, value: str) -> str:
        return _validated_email(value)


class PasswordResetRequestResponse(ApiModel):
    """Always the same shape, whether or not the address has an account (AC-010, NFR-003).

    Telling the caller whether the address exists would let anyone probe the user
    list, so the response never varies with the account's state.
    """

    message: str = "If an account with that email exists, a password reset email has been sent."


class PasswordResetConfirmRequest(ApiModel):
    """The token carried by the reset link, and the new password to set (AC-011, AC-012)."""

    token: str
    password: str


class PasswordResetConfirmResponse(ApiModel):
    """Confirms the password was updated and can be used to sign in (AC-011)."""

    email: str
    message: str = "Your password has been reset. You can now sign in with your new password."
