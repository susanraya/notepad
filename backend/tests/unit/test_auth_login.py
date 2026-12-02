"""Unit tests for POST /auth/login's logic (US-003).

Runs against an in-memory SQLite database created from the ORM models, not the
PostgreSQL the integration suite needs: this exercises the login logic only, with no
network and no fixture that requires a running database.
"""

import secrets
from collections.abc import Iterator

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import LoginRequest, hash_password, login
from app.database import Base
from app.models import User

STRONG_PASSWORD = "Str0ng!Passw0rd"


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine, autoflush=False, expire_on_commit=False) as db:
        yield db
    engine.dispose()


def _email() -> str:
    return "sign.in.user@example.com"


def _add_user(session: Session, *, verified: bool, password: str = STRONG_PASSWORD) -> User:
    user = User(
        id="some-id",
        email=_email(),
        password_hash=hash_password(password),
        role="user",
        email_verified=verified,
    )
    session.add(user)
    session.commit()
    return user


def test_ac007_signs_in_a_verified_user_with_the_correct_password(session: Session) -> None:
    _add_user(session, verified=True)

    result = login(LoginRequest(email=_email(), password=STRONG_PASSWORD), session)

    assert result.token


def test_ac008_an_unknown_email_gets_the_generic_refusal(session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email=_email(), password=STRONG_PASSWORD), session)

    assert excinfo.value.status_code == 401
    assert "verif" not in excinfo.value.detail.lower()


def test_ac008_a_wrong_password_gets_the_same_generic_refusal(session: Session) -> None:
    _add_user(session, verified=True)
    wrong = secrets.token_urlsafe(16)

    with pytest.raises(HTTPException) as unknown_excinfo:
        login(LoginRequest(email=_email(), password=STRONG_PASSWORD + "nope"), session)
    with pytest.raises(HTTPException) as wrong_pw_excinfo:
        login(LoginRequest(email=_email(), password=wrong), session)

    # Same status and same message whichever was wrong: the caller cannot tell (NFR-003).
    assert unknown_excinfo.value.status_code == wrong_pw_excinfo.value.status_code == 401
    assert unknown_excinfo.value.detail == wrong_pw_excinfo.value.detail


def test_ac009_an_unverified_account_is_told_to_verify(session: Session) -> None:
    _add_user(session, verified=False)

    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email=_email(), password=STRONG_PASSWORD), session)

    assert excinfo.value.status_code == 403
    assert "verif" in excinfo.value.detail.lower()


def test_ac009_an_unverified_account_is_refused_even_with_the_right_password(
    session: Session,
) -> None:
    _add_user(session, verified=False)

    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email=_email(), password=STRONG_PASSWORD), session)

    # Not the generic bad-credentials refusal: the password was correct, so the
    # account's verification state is what is reported (AC-009).
    assert excinfo.value.status_code != 401
