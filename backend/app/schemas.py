"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

import re

from pydantic import field_validator

from app.api_model import ApiModel

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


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
        value = value.strip()
        if not _EMAIL_RE.match(value):
            raise ValueError("Enter a valid email address.")
        return value


class RegisterResponse(ApiModel):
    """Confirms the new account and that it is not usable yet (AC-001)."""

    id: str
    email: str
    message: str = "Account created. Check your email to verify it before you sign in."
