"""Unit tests for POST /auth/register's logic (US-001).

Runs against an in-memory SQLite database created from the ORM models, not the
PostgreSQL the integration suite needs: this exercises the registration logic only,
with no network and no fixture that requires a running database.
"""

from collections.abc import Iterator

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import hash_password, verify_password
from app.database import Base
from app.models import User
from app.routers.auth import password_is_weak, register, send_verification_email
from app.schemas import RegisterRequest


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    with Session(engine, autoflush=False, expire_on_commit=False) as db:
        yield db
    engine.dispose()


def _email() -> str:
    return "new.user@example.com"


STRONG_PASSWORD = "Str0ng!Passw0rd"


def test_ac001_creates_the_account_and_prompts_for_verification(session: Session) -> None:
    body = RegisterRequest(email=_email(), password=STRONG_PASSWORD)

    result = register(body, session)

    assert result.email == _email()
    assert result.id
    assert "verify" in result.message.lower()


def test_ac001_stores_the_password_only_as_a_hash(session: Session) -> None:
    body = RegisterRequest(email=_email(), password=STRONG_PASSWORD)

    register(body, session)

    stored = session.query(User).filter_by(email=_email()).one()
    assert stored.password_hash != STRONG_PASSWORD
    assert verify_password(STRONG_PASSWORD, stored.password_hash)


def test_ac001_the_new_account_is_not_yet_verified(session: Session) -> None:
    body = RegisterRequest(email=_email(), password=STRONG_PASSWORD)

    register(body, session)

    stored = session.query(User).filter_by(email=_email()).one()
    assert stored.email_verified is False


def test_ac002_rejects_an_email_already_registered(session: Session) -> None:
    session.add(
        User(
            id="existing-id",
            email=_email(),
            password_hash=hash_password(STRONG_PASSWORD),
            role="user",
            email_verified=False,
        )
    )
    session.commit()

    with pytest.raises(HTTPException) as excinfo:
        register(RegisterRequest(email=_email(), password=STRONG_PASSWORD), session)

    assert excinfo.value.status_code == 409


@pytest.mark.parametrize(
    "weak_password",
    [
        "short1A!",  # too short
        "alllowercase1!",  # no uppercase
        "ALLUPPERCASE1!",  # no lowercase
        "NoDigitsHere!",  # no digit
        "NoSymbolsHere1",  # no symbol
    ],
)
def test_ac003_rejects_a_password_missing_a_requirement(
    session: Session, weak_password: str
) -> None:
    assert password_is_weak(weak_password) is True

    with pytest.raises(HTTPException) as excinfo:
        register(RegisterRequest(email=_email(), password=weak_password), session)

    assert excinfo.value.status_code == 422


def test_ac003_accepts_a_password_meeting_every_requirement() -> None:
    assert password_is_weak(STRONG_PASSWORD) is False


def test_send_verification_email_does_not_raise() -> None:
    user = User(
        id="some-id",
        email=_email(),
        password_hash="irrelevant",
        role="user",
        email_verified=False,
    )
    send_verification_email(user, "some-token")
