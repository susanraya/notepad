"""Registration endpoint: POST /auth/register (US-001)."""

import logging
import re
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, find_user, hash_password
from app.database import get_db
from app.errors import EMAIL_ALREADY_REGISTERED, WEAK_PASSWORD
from app.models import User
from app.schemas import RegisterRequest, RegisterResponse

router = APIRouter(prefix="/auth", tags=["Auth"])

logger = logging.getLogger(__name__)

MIN_PASSWORD_LENGTH = 10
_SYMBOL_RE = re.compile(r"[^A-Za-z0-9]")


def password_is_weak(password: str) -> bool:
    """True when `password` fails a requirement in errors.WEAK_PASSWORD (AC-003)."""
    return (
        len(password) < MIN_PASSWORD_LENGTH
        or not any(c.isupper() for c in password)
        or not any(c.islower() for c in password)
        or not any(c.isdigit() for c in password)
        or _SYMBOL_RE.search(password) is None
    )


def send_verification_email(user: User) -> None:
    """Triggers the email the new user must open before using the app (AC-001).

    No email provider is wired up this sprint -- that is the verify-email endpoint's
    story, together with its token table -- so this only records the trigger. Swap
    the body for a real send later; the call site, the response and the tests do
    not have to change.
    """
    logger.info("verification email queued for %s", user.email)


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
    session.commit()

    send_verification_email(user)

    return RegisterResponse(id=user.id, email=user.email)
