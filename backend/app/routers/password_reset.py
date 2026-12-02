"""Password reset endpoints (US-004).

Token issuance, expiry/one-time-use and password hashing mirror the email-verification
flow in app/routers/auth.py, with its own purpose and lifetime so a verification link
can never be replayed as a reset link and vice versa.
"""

import hashlib
import logging
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import find_user, hash_password
from app.database import get_db
from app.email import app_base_url, send_email
from app.errors import PASSWORD_RESET_TOKEN_INVALID, WEAK_PASSWORD
from app.models import EmailToken, User
from app.routers.auth import password_is_weak
from app.schemas import (
    PasswordResetConfirmRequest,
    PasswordResetConfirmResponse,
    PasswordResetRequest,
    PasswordResetRequestResponse,
)

router = APIRouter(prefix="/auth/password-reset", tags=["Auth"])

logger = logging.getLogger(__name__)

RESET_PURPOSE = "password_reset"
TOKEN_LIFETIME = timedelta(hours=1)


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def issue_reset_token(session: Session, user: User) -> str:
    """Creates a fresh, single-use reset token for `user` and stores its hash.

    The raw token is returned once, for the email link, and never stored (AC-011,
    NFR-004): the database only ever holds what a dump of it would be useless for.
    """
    token = secrets.token_urlsafe(32)
    now = datetime.now(UTC)
    session.add(
        EmailToken(
            id=str(uuid4()),
            user_id=user.id,
            token_hash=_hash_token(token),
            purpose=RESET_PURPOSE,
            expires_at=now + TOKEN_LIFETIME,
        )
    )
    session.flush()
    return token


def _as_aware(value: datetime) -> datetime:
    """SQLite drops tzinfo on the round trip; PostgreSQL keeps it. Either way this
    treats a naive value as UTC, which is what was stored."""
    return value if value.tzinfo is not None else value.replace(tzinfo=UTC)


def find_valid_reset_token(session: Session, token: str) -> EmailToken | None:
    """The unused, unexpired reset token this raw `token` hashes to, if any (AC-012)."""
    record = session.scalars(
        select(EmailToken).where(
            EmailToken.token_hash == _hash_token(token),
            EmailToken.purpose == RESET_PURPOSE,
        )
    ).first()
    if record is None:
        return None
    if record.used_at is not None:
        return None
    if _as_aware(record.expires_at) <= datetime.now(UTC):
        return None
    return record


def send_reset_email(user: User, token: str) -> None:
    """Sends the link the user must open to set a new password (AC-010)."""
    link = f"{app_base_url()}/password-reset?token={token}"
    send_email(
        to=user.email,
        subject="Reset your password",
        body=f"Open this link to set a new password:\n\n{link}\n\n"
        "This link expires in 1 hour and can be used once. If you did not request "
        "this, you can ignore this email.",
    )


@router.post(
    "/request",
    response_model=PasswordResetRequestResponse,
)
def request_password_reset(
    body: PasswordResetRequest, session: Annotated[Session, Depends(get_db)]
) -> PasswordResetRequestResponse:
    """Sends a reset link, with the same response whether or not the address has an
    account (AC-010, NFR-003): telling the caller otherwise would let anyone probe
    the user list."""
    user = find_user(session, body.email.strip())
    if user is not None:
        token = issue_reset_token(session, user)
        session.commit()
        send_reset_email(user, token)

    return PasswordResetRequestResponse()


@router.post(
    "/confirm",
    response_model=PasswordResetConfirmResponse,
    responses={
        PASSWORD_RESET_TOKEN_INVALID.status_code: {
            "description": PASSWORD_RESET_TOKEN_INVALID.message
        },
        WEAK_PASSWORD.status_code: {"description": WEAK_PASSWORD.message},
    },
)
def confirm_password_reset(
    body: PasswordResetConfirmRequest, session: Annotated[Session, Depends(get_db)]
) -> PasswordResetConfirmResponse:
    """Sets the new password from the link token (AC-011); refuses an expired or
    already-used token, offering a new one (AC-012, NFR-004)."""
    record = find_valid_reset_token(session, body.token)
    if record is None:
        raise HTTPException(*PASSWORD_RESET_TOKEN_INVALID)

    if password_is_weak(body.password):
        raise HTTPException(*WEAK_PASSWORD)

    user = session.get(User, record.user_id)
    if user is None:
        raise HTTPException(*PASSWORD_RESET_TOKEN_INVALID)

    user.password_hash = hash_password(body.password)
    record.used_at = datetime.now(UTC)
    session.commit()

    return PasswordResetConfirmResponse(email=user.email)
