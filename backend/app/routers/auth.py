"""Registration and email-verification endpoints (US-001, US-002)."""

import hashlib
import logging
import re
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, find_user, hash_password
from app.database import get_db
from app.email import app_base_url, send_email
from app.errors import EMAIL_ALREADY_REGISTERED, VERIFICATION_TOKEN_INVALID, WEAK_PASSWORD
from app.models import EmailToken, User
from app.schemas import (
    RegisterRequest,
    RegisterResponse,
    ResendVerificationRequest,
    ResendVerificationResponse,
    VerifyEmailRequest,
    VerifyEmailResponse,
)

router = APIRouter(prefix="/auth", tags=["Auth"])

logger = logging.getLogger(__name__)

MIN_PASSWORD_LENGTH = 10
_SYMBOL_RE = re.compile(r"[^A-Za-z0-9]")

VERIFICATION_PURPOSE = "verify_email"
TOKEN_LIFETIME = timedelta(hours=24)


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def issue_verification_token(session: Session, user: User) -> str:
    """Creates a fresh, single-use verification token for `user` and stores its hash.

    The raw token is returned once, for the email link, and never stored (AC-004,
    NFR-004): the database only ever holds what a dump of it would be useless for.
    """
    token = secrets.token_urlsafe(32)
    now = datetime.now(UTC)
    session.add(
        EmailToken(
            id=str(uuid4()),
            user_id=user.id,
            token_hash=_hash_token(token),
            purpose=VERIFICATION_PURPOSE,
            expires_at=now + TOKEN_LIFETIME,
        )
    )
    session.flush()
    return token


def _as_aware(value: datetime) -> datetime:
    """SQLite drops tzinfo on the round trip; PostgreSQL keeps it. Either way this
    treats a naive value as UTC, which is what was stored."""
    return value if value.tzinfo is not None else value.replace(tzinfo=UTC)


def find_valid_verification_token(session: Session, token: str) -> EmailToken | None:
    """The unused, unexpired verification token this raw `token` hashes to, if any."""
    record = session.scalars(
        select(EmailToken).where(
            EmailToken.token_hash == _hash_token(token),
            EmailToken.purpose == VERIFICATION_PURPOSE,
        )
    ).first()
    if record is None:
        return None
    if record.used_at is not None:
        return None
    if _as_aware(record.expires_at) <= datetime.now(UTC):
        return None
    return record


def password_is_weak(password: str) -> bool:
    """True when `password` fails a requirement in errors.WEAK_PASSWORD (AC-003)."""
    return (
        len(password) < MIN_PASSWORD_LENGTH
        or not any(c.isupper() for c in password)
        or not any(c.islower() for c in password)
        or not any(c.isdigit() for c in password)
        or _SYMBOL_RE.search(password) is None
    )


def send_verification_email(user: User, token: str) -> None:
    """Sends the link the new user must open before using the app (AC-001, AC-004)."""
    link = f"{app_base_url()}/verify-email?token={token}"
    send_email(
        to=user.email,
        subject="Verify your email",
        body=f"Open this link to verify your email and activate your account:\n\n{link}\n\n"
        "This link expires in 24 hours and can be used once.",
    )


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=201,
    responses={
        EMAIL_ALREADY_REGISTERED.status_code: {"description": EMAIL_ALREADY_REGISTERED.message},
        WEAK_PASSWORD.status_code: {"description": WEAK_PASSWORD.message},
    },
)
def register(
    body: RegisterRequest, session: Annotated[Session, Depends(get_db)]
) -> RegisterResponse:
    if find_user(session, body.email) is not None:
        raise HTTPException(*EMAIL_ALREADY_REGISTERED)
    if password_is_weak(body.password):
        raise HTTPException(*WEAK_PASSWORD)

    user = User(
        id=str(uuid4()),
        email=body.email,
        password_hash=hash_password(body.password),
        role=USER_ROLE,
        email_verified=False,
    )
    session.add(user)
    session.flush()
    token = issue_verification_token(session, user)
    session.commit()

    send_verification_email(user, token)

    return RegisterResponse(id=user.id, email=user.email)


@router.post(
    "/verify-email",
    response_model=VerifyEmailResponse,
    responses={
        VERIFICATION_TOKEN_INVALID.status_code: {"description": VERIFICATION_TOKEN_INVALID.message},
    },
)
def verify_email(
    body: VerifyEmailRequest, session: Annotated[Session, Depends(get_db)]
) -> VerifyEmailResponse:
    """Marks the account verified from the link token (AC-005); refuses an expired or
    already-used token (AC-006, NFR-004)."""
    record = find_valid_verification_token(session, body.token)
    if record is None:
        raise HTTPException(*VERIFICATION_TOKEN_INVALID)

    user = session.get(User, record.user_id)
    if user is None:
        raise HTTPException(*VERIFICATION_TOKEN_INVALID)

    record.used_at = datetime.now(UTC)
    user.email_verified = True
    session.commit()

    return VerifyEmailResponse(email=user.email)


@router.post(
    "/resend-verification",
    response_model=ResendVerificationResponse,
)
def resend_verification(
    body: ResendVerificationRequest, session: Annotated[Session, Depends(get_db)]
) -> ResendVerificationResponse:
    """Sends a fresh verification email, with the same response whether or not the
    address has an account or is already verified (AC-006): telling the caller
    otherwise would let anyone probe the user list."""
    user = find_user(session, body.email)
    if user is not None and not user.email_verified:
        token = issue_verification_token(session, user)
        session.commit()
        send_verification_email(user, token)

    return ResendVerificationResponse()
