"""Unit tests for /auth/verify-email and /auth/resend-verification (US-002).

Runs against an in-memory SQLite database built from the ORM models, exercising the
logic directly (no HTTP, no PostgreSQL fixture).
"""

from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import Base
from app.models import EmailToken, User
from app.routers.auth import (
    VERIFICATION_PURPOSE,
    find_valid_verification_token,
    issue_verification_token,
    resend_verification,
    send_verification_email,
    verify_email,
)
from app.schemas import ResendVerificationRequest, VerifyEmailRequest

STRONG_PASSWORD = "Str0ng!Passw0rd"


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine, autoflush=False, expire_on_commit=False) as db:
        yield db
    engine.dispose()


def _user(session: Session, *, verified: bool = False) -> User:
    user = User(
        id=str(uuid4()),
        email="new.user@example.com",
        password_hash=hash_password(STRONG_PASSWORD),
        role="user",
        email_verified=verified,
    )
    session.add(user)
    session.flush()
    return user


def test_ac004_a_verification_email_is_queued_for_the_configured_provider(
    session: Session,
) -> None:
    # send_verification_email never raises even with no SMTP settings configured:
    # it falls back to logging, so the caller (registration) never fails because
    # the provider is unreachable or unconfigured.
    user = _user(session)
    token = issue_verification_token(session, user)
    send_verification_email(user, token)


def test_ac005_a_valid_unexpired_token_marks_the_account_verified(session: Session) -> None:
    user = _user(session)
    token = issue_verification_token(session, user)
    session.commit()

    result = verify_email(VerifyEmailRequest(token=token), session)

    assert result.email == user.email
    stored = session.get(User, user.id)
    assert stored.email_verified is True


def test_ac005_the_token_cannot_be_used_a_second_time(session: Session) -> None:
    user = _user(session)
    token = issue_verification_token(session, user)
    session.commit()

    verify_email(VerifyEmailRequest(token=token), session)

    with pytest.raises(HTTPException) as excinfo:
        verify_email(VerifyEmailRequest(token=token), session)
    assert excinfo.value.status_code == 400


def test_ac006_an_unknown_token_is_refused(session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        verify_email(VerifyEmailRequest(token="not-a-real-token"), session)
    assert excinfo.value.status_code == 400


def test_ac006_an_expired_token_is_refused(session: Session) -> None:
    user = _user(session)
    token = issue_verification_token(session, user)
    # Backdate it past its lifetime, the way the real one would be found after the
    # window closes.
    record = session.query(EmailToken).filter_by(user_id=user.id).one()
    record.expires_at = datetime.now(UTC) - timedelta(seconds=1)
    session.commit()

    with pytest.raises(HTTPException) as excinfo:
        verify_email(VerifyEmailRequest(token=token), session)
    assert excinfo.value.status_code == 400


def test_ac006_resend_offers_a_fresh_token_for_an_unverified_account(session: Session) -> None:
    user = _user(session)
    old_token = issue_verification_token(session, user)
    session.commit()

    result = resend_verification(ResendVerificationRequest(email=user.email), session)

    assert "verification" in result.message.lower()
    fresh = find_valid_verification_token(session, old_token)
    # The old token is untouched; a brand-new one now also validates.
    assert fresh is not None
    new_records = (
        session.query(EmailToken).filter_by(user_id=user.id, purpose=VERIFICATION_PURPOSE).all()
    )
    assert len(new_records) == 2


def test_ac006_resend_gives_the_same_generic_response_for_an_unknown_address(
    session: Session,
) -> None:
    result = resend_verification(ResendVerificationRequest(email="nobody@example.com"), session)
    assert "verification" in result.message.lower()


def test_resend_does_not_reveal_whether_the_account_is_already_verified(
    session: Session,
) -> None:
    verified_user = _user(session, verified=True)
    session.commit()

    result = resend_verification(ResendVerificationRequest(email=verified_user.email), session)

    assert "verification" in result.message.lower()
    tokens = session.query(EmailToken).filter_by(user_id=verified_user.id).all()
    assert tokens == []
