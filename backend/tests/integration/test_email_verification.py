"""Email verification: valid, expired and already-used tokens, and resend.

Covers AC-004 (POST /auth/register triggers a verification email), AC-005 (POST
/auth/verify-email with a valid, unexpired token) and AC-006 (POST /auth/verify-email
with an expired or already-used token, and POST /auth/resend-verification).

The API exposes no endpoint to read a test mailbox or outbox, so the token a
verification email would carry is read (and, for the expired case, backdated) directly
from the `users` row through `db_session`: the same session the `client` fixture runs
its requests on, inside the same uncommitted transaction, so a direct write is visible
to the next request without a commit. See the `risk` field of the task report for what
this does and does not prove.
"""

import secrets
from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session


def _strong_password() -> str:
    # A short name, not `password`: see tests/conftest.py's own comment on this.
    return secrets.token_urlsafe(16) + "Aa1!"


def _verification_token(db_session: Session, email: str) -> str:
    row = db_session.execute(
        text("SELECT verification_token FROM users WHERE email = :email"),
        {"email": email},
    ).one()
    token = row[0]
    assert token, f"no verification token was recorded for {email}"
    return token


def _expire_token(db_session: Session, email: str) -> None:
    past = datetime.now(UTC) - timedelta(days=1)
    db_session.execute(
        text("UPDATE users SET verification_token_expires_at = :expires_at WHERE email = :email"),
        {"expires_at": past, "email": email},
    )


def test_tc007_registration_triggers_verification_email_via_configured_provider(
    client: TestClient, db_session: Session
) -> None:
    pw = _strong_password()

    response = client.post(
        "/auth/register",
        json={"email": "alice.newuser@example.com", "password": pw},
    )

    assert response.status_code == 201, response.text
    body = response.json()
    assert body["email"] == "alice.newuser@example.com"
    assert "verify" in body["message"].lower()

    row = db_session.execute(
        text("SELECT email_verified, verification_token FROM users WHERE email = :email"),
        {"email": "alice.newuser@example.com"},
    ).one()
    assert row[0] is False
    # The outbox itself is not exposed by the API: a verification token recorded for
    # the account is the closest evidence a test can read that an email carrying it was
    # dispatched through the configured provider.
    assert row[1], (
        "no verification token was recorded, so no verification email could have been sent"
    )


def test_tc009_valid_unexpired_verification_link_marks_email_verified_and_allows_sign_in(
    client: TestClient, db_session: Session
) -> None:
    pw = _strong_password()
    email = "carol.jones@example.com"

    register = client.post("/auth/register", json={"email": email, "password": pw})
    assert register.status_code == 201, register.text

    token = _verification_token(db_session, email)

    verify = client.post("/auth/verify-email", json={"token": token})
    assert verify.status_code == 200, verify.text
    verify_body = verify.json()
    assert verify_body["email"] == email
    assert "verified" in verify_body["message"].lower()

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]

    me = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me.status_code == 200, me.text
    assert me.json()["email"] == email


def test_tc011_expired_verification_link_is_refused_and_a_new_email_can_be_requested(
    client: TestClient, db_session: Session
) -> None:
    email = "emma.wright@example.com"
    register = client.post("/auth/register", json={"email": email, "password": _strong_password()})
    assert register.status_code == 201, register.text

    token = _verification_token(db_session, email)
    _expire_token(db_session, email)

    verify = client.post("/auth/verify-email", json={"token": token})
    assert verify.status_code in (400, 401), verify.text
    assert "expired" in verify.text.lower() or "invalid" in verify.text.lower()

    resend = client.post("/auth/resend-verification", json={"email": email})
    assert resend.status_code == 200, resend.text
    assert resend.json()["message"]


def test_tc012_already_used_verification_link_is_refused_and_a_new_email_can_be_requested(
    client: TestClient, db_session: Session
) -> None:
    email = "frank.lee@example.com"
    register = client.post("/auth/register", json={"email": email, "password": _strong_password()})
    assert register.status_code == 201, register.text

    token = _verification_token(db_session, email)

    first = client.post("/auth/verify-email", json={"token": token})
    assert first.status_code == 200, first.text
    assert "verified" in first.json()["message"].lower()

    second = client.post("/auth/verify-email", json={"token": token})
    assert second.status_code in (400, 401), second.text
    assert "used" in second.text.lower() or "invalid" in second.text.lower()

    resend = client.post("/auth/resend-verification", json={"email": email})
    assert resend.status_code == 200, resend.text
    assert resend.json()["message"]
