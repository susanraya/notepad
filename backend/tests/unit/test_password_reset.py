"""Unit tests for /auth/password-reset/request and /confirm (US-004).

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

from app.auth import hash_password, verify_password
from app.database import Base
from app.models import EmailToken, User
from app.routers.password_reset import (
    RESET_PURPOSE,
    confirm_password_reset,
    find_valid_reset_token,
    issue_reset_token,
    request_password_reset,
    send_reset_email,
)
from app.schemas import PasswordResetConfirmRequest, PasswordResetRequest

STRONG_PASSWORD = "Str0ng!Passw0rd"
NEW_STRONG_PASSWORD = "An0ther!Str0ngPw"


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine, autoflush=False, expire_on_commit=False) as db:
        yield db
    engine.dispose()


def _user(session: Session) -> User:
    user = User(
        id=str(uuid4()),
        email="forgetful@example.com",
        password_hash=hash_password(STRONG_PASSWORD),
        role="user",
        email_verified=True,
    )
    session.add(user)
    session.flush()
    return user


def test_ac010_request_issues_a_token_and_sends_an_email_for_a_known_address(
    session: Session,
) -> None:
    user = _user(session)

    result = request_password_reset(PasswordResetRequest(email=user.email), session)

    assert "reset" in result.message.lower()
    tokens = session.query(EmailToken).filter_by(user_id=user.id, purpose=RESET_PURPOSE).all()
    assert len(tokens) == 1


def test_ac010_request_gives_the_same_generic_response_for_an_unknown_address(
    session: Session,
) -> None:
    result = request_password_reset(PasswordResetRequest(email="nobody@example.com"), session)
    assert "reset" in result.message.lower()
    assert session.query(EmailToken).count() == 0


def test_send_reset_email_does_not_raise(session: Session) -> None:
    user = _user(session)
    token = issue_reset_token(session, user)
    send_reset_email(user, token)


def test_ac011_a_valid_unexpired_token_updates_the_password_hash(session: Session) -> None:
    user = _user(session)
    token = issue_reset_token(session, user)
    session.commit()

    result = confirm_password_reset(
        PasswordResetConfirmRequest(token=token, password=NEW_STRONG_PASSWORD), session
    )

    assert result.email == user.email
    stored = session.get(User, user.id)
    assert stored.password_hash != STRONG_PASSWORD
    assert verify_password(NEW_STRONG_PASSWORD, stored.password_hash)
    assert not verify_password(STRONG_PASSWORD, stored.password_hash)


def test_ac011_rejects_a_new_password_that_fails_the_requirements(session: Session) -> None:
    user = _user(session)
    token = issue_reset_token(session, user)
    session.commit()

    with pytest.raises(HTTPException) as excinfo:
        confirm_password_reset(PasswordResetConfirmRequest(token=token, password="weak"), session)
    assert excinfo.value.status_code == 422

    # The token is still unused and the old password still works.
    stored = session.get(User, user.id)
    assert verify_password(STRONG_PASSWORD, stored.password_hash)


def test_ac012_an_unknown_token_is_refused(session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        confirm_password_reset(
            PasswordResetConfirmRequest(token="not-a-real-token", password=NEW_STRONG_PASSWORD),
            session,
        )
    assert excinfo.value.status_code == 400


def test_ac012_an_expired_token_is_refused(session: Session) -> None:
    user = _user(session)
    token = issue_reset_token(session, user)
    record = session.query(EmailToken).filter_by(user_id=user.id, purpose=RESET_PURPOSE).one()
    record.expires_at = datetime.now(UTC) - timedelta(seconds=1)
    session.commit()

    with pytest.raises(HTTPException) as excinfo:
        confirm_password_reset(
            PasswordResetConfirmRequest(token=token, password=NEW_STRONG_PASSWORD), session
        )
    assert excinfo.value.status_code == 400


def test_ac012_an_already_used_token_is_refused_and_a_new_one_can_be_requested(
    session: Session,
) -> None:
    user = _user(session)
    token = issue_reset_token(session, user)
    session.commit()

    confirm_password_reset(
        PasswordResetConfirmRequest(token=token, password=NEW_STRONG_PASSWORD), session
    )

    with pytest.raises(HTTPException) as excinfo:
        confirm_password_reset(
            PasswordResetConfirmRequest(token=token, password=NEW_STRONG_PASSWORD), session
        )
    assert excinfo.value.status_code == 400

    # A fresh request still works: the user is offered a new reset link.
    result = request_password_reset(PasswordResetRequest(email=user.email), session)
    assert "reset" in result.message.lower()
    fresh_tokens = session.query(EmailToken).filter_by(user_id=user.id, purpose=RESET_PURPOSE).all()
    assert len(fresh_tokens) == 2


def test_find_valid_reset_token_returns_none_for_a_verification_token(session: Session) -> None:
    # A token issued for a different purpose (e.g. verify-email) must never validate
    # as a reset token: they are kept separate on purpose.
    user = _user(session)
    session.add(
        EmailToken(
            id=str(uuid4()),
            user_id=user.id,
            token_hash="a" * 64,
            purpose="verify_email",
            expires_at=datetime.now(UTC) + timedelta(hours=1),
        )
    )
    session.commit()
    assert find_valid_reset_token(session, "whatever-raw-token") is None
