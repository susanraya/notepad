"""Password reset: generic request message, successful reset, and refusal of an
expired or already-used token with the offer of a fresh one.

Covers AC-010 (POST /auth/password-reset/request), AC-011 and AC-012 (POST
/auth/password-reset/confirm).

The API exposes no endpoint to read a test mailbox, an outbox, or the raw reset token a
real email would carry: only its sha256 hash is ever stored (NFR-004). For the cases
that start from "a valid/expired/used reset token already exists" this test writes that
row itself, straight into the `email_tokens` table, hashing a token value it chooses the
same way the issuer does (sha256 hex digest) -- the same shortcut
`tests/integration/test_email_verification.py` takes for verification tokens, adapted to
the token table the data model actually uses. See the `risk` field of the task report
for what this assumes and does not prove.
"""

import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user

# The purpose this reset token row is written under, inferred from the module's own
# naming (`app/routers/password_reset.py`) since no endpoint reveals it.
_RESET_PURPOSE = "password_reset"


def _strong_password() -> str:
    # A short name, not `password`: see tests/conftest.py's own comment on this.
    return secrets.token_urlsafe(16) + "Aa1!"


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _as_aware(value: datetime) -> datetime:
    """SQLite drops tzinfo on the round trip; PostgreSQL keeps it. Either way this
    treats a naive value as UTC, which is what was stored."""
    return value if value.tzinfo is not None else value.replace(tzinfo=UTC)


def _user_id(db_session: Session, email: str) -> str:
    row = db_session.execute(
        text("SELECT id FROM users WHERE email = :email"), {"email": email}
    ).one()
    return row[0]


def _insert_reset_token(
    db_session: Session,
    *,
    email: str,
    token: str,
    expires_at: datetime,
    used_at: datetime | None = None,
) -> None:
    db_session.execute(
        text(
            "INSERT INTO email_tokens (id, user_id, token_hash, purpose, expires_at, used_at) "
            "VALUES (:id, :user_id, :token_hash, :purpose, :expires_at, :used_at)"
        ),
        {
            "id": str(uuid4()),
            "user_id": _user_id(db_session, email),
            "token_hash": _hash_token(token),
            "purpose": _RESET_PURPOSE,
            "expires_at": expires_at,
            "used_at": used_at,
        },
    )
    db_session.flush()


def _reset_tokens(db_session: Session, email: str) -> list[tuple[str, datetime, datetime | None]]:
    """Every `email_tokens` row for `email`, oldest first."""
    return db_session.execute(
        text(
            "SELECT et.token_hash, et.expires_at, et.used_at "
            "FROM email_tokens et JOIN users u ON u.id = et.user_id "
            "WHERE u.email = :email ORDER BY et.created_at"
        ),
        {"email": email},
    ).all()


def _email(name: str) -> str:
    return f"{name}-{uuid4().hex[:12]}@example.com"


# AC-010: the request endpoint never reveals whether an account exists.


def test_tc023_reset_request_for_existing_account_returns_generic_message(
    client: TestClient, db_session: Session
) -> None:
    email = _email("alice")
    ensure_user(db_session, email=email, password=_strong_password(), role=USER_ROLE)

    response = client.post("/auth/password-reset/request", json={"email": email})

    assert response.status_code == 200, response.text
    assert response.json()["message"]

    rows = _reset_tokens(db_session, email)
    assert rows, "no reset token was recorded, so no reset email could have been sent"
    _, expires_at, used_at = rows[-1]
    assert used_at is None
    assert _as_aware(expires_at) > datetime.now(UTC)


def test_tc024_reset_request_for_unknown_account_returns_same_generic_message(
    client: TestClient, db_session: Session
) -> None:
    existing_email = _email("bob")
    ensure_user(db_session, email=existing_email, password=_strong_password(), role=USER_ROLE)
    existing_response = client.post("/auth/password-reset/request", json={"email": existing_email})
    assert existing_response.status_code == 200, existing_response.text

    unknown_response = client.post(
        "/auth/password-reset/request", json={"email": _email("unknown")}
    )

    assert unknown_response.status_code == 200, unknown_response.text
    assert unknown_response.json() == existing_response.json()


# AC-011: a valid token lets the user set a new, compliant password.


def test_tc027_confirm_reset_with_valid_token_updates_password_and_allows_sign_in(
    client: TestClient, db_session: Session
) -> None:
    email = _email("carol")
    old_pw = _strong_password()
    ensure_user(db_session, email=email, password=old_pw, role=USER_ROLE)
    token = f"reset-tok-{uuid4().hex[:12]}"
    _insert_reset_token(
        db_session, email=email, token=token, expires_at=datetime.now(UTC) + timedelta(hours=1)
    )
    new_pw = _strong_password()

    confirm = client.post("/auth/password-reset/confirm", json={"token": token, "password": new_pw})

    assert confirm.status_code == 200, confirm.text
    assert confirm.json()["email"] == email

    new_login = client.post("/auth/login", json={"email": email, "password": new_pw})
    assert new_login.status_code == 200, new_login.text
    assert new_login.json()["token"]

    old_login = client.post("/auth/login", json={"email": email, "password": old_pw})
    assert old_login.status_code != 200, old_login.text

    row = db_session.execute(
        text("SELECT password_hash FROM users WHERE email = :email"), {"email": email}
    ).one()
    assert row[0] != new_pw
    assert row[0] != old_pw


def test_tc028_confirm_reset_rejected_when_new_password_fails_requirements(
    client: TestClient, db_session: Session
) -> None:
    email = _email("dan")
    old_pw = _strong_password()
    ensure_user(db_session, email=email, password=old_pw, role=USER_ROLE)
    token = f"reset-tok-{uuid4().hex[:12]}"
    _insert_reset_token(
        db_session, email=email, token=token, expires_at=datetime.now(UTC) + timedelta(hours=1)
    )
    # Too short, no digit, no symbol: fails every rule in one go.
    weak_pw = "short"

    confirm = client.post(
        "/auth/password-reset/confirm", json={"token": token, "password": weak_pw}
    )

    assert confirm.status_code == 422, confirm.text

    login = client.post("/auth/login", json={"email": email, "password": old_pw})
    assert login.status_code == 200, login.text


# AC-012: an expired or already-used token is refused, and a fresh link can be had.


def test_tc031_confirm_reset_refused_for_expired_token(
    client: TestClient, db_session: Session
) -> None:
    email = _email("gina")
    old_pw = _strong_password()
    ensure_user(db_session, email=email, password=old_pw, role=USER_ROLE)
    token = f"reset-tok-expired-{uuid4().hex[:12]}"
    _insert_reset_token(
        db_session, email=email, token=token, expires_at=datetime.now(UTC) - timedelta(hours=1)
    )

    confirm = client.post(
        "/auth/password-reset/confirm", json={"token": token, "password": _strong_password()}
    )

    assert confirm.status_code == 400, confirm.text
    assert "expired" in confirm.text.lower() or "invalid" in confirm.text.lower()

    login = client.post("/auth/login", json={"email": email, "password": old_pw})
    assert login.status_code == 200, login.text


def test_tc032_confirm_reset_refused_for_already_used_token(
    client: TestClient, db_session: Session
) -> None:
    email = _email("hank")
    # The password a prior, successful use of this token is assumed to have already set.
    current_pw = _strong_password()
    ensure_user(db_session, email=email, password=current_pw, role=USER_ROLE)
    token = f"reset-tok-used-{uuid4().hex[:12]}"
    _insert_reset_token(
        db_session,
        email=email,
        token=token,
        expires_at=datetime.now(UTC) + timedelta(hours=1),
        used_at=datetime.now(UTC) - timedelta(minutes=5),
    )

    confirm = client.post(
        "/auth/password-reset/confirm", json={"token": token, "password": _strong_password()}
    )

    assert confirm.status_code == 400, confirm.text
    assert "used" in confirm.text.lower() or "invalid" in confirm.text.lower()

    login = client.post("/auth/login", json={"email": email, "password": current_pw})
    assert login.status_code == 200, login.text


def test_tc033_fresh_reset_link_can_be_requested_after_a_refusal(
    client: TestClient, db_session: Session
) -> None:
    email = _email("gina")
    ensure_user(db_session, email=email, password=_strong_password(), role=USER_ROLE)
    expired_token = f"reset-tok-expired-{uuid4().hex[:12]}"
    _insert_reset_token(
        db_session,
        email=email,
        token=expired_token,
        expires_at=datetime.now(UTC) - timedelta(hours=1),
    )
    refusal = client.post(
        "/auth/password-reset/confirm",
        json={"token": expired_token, "password": _strong_password()},
    )
    assert refusal.status_code == 400, refusal.text

    response = client.post("/auth/password-reset/request", json={"email": email})

    assert response.status_code == 200, response.text
    assert response.json()["message"]

    fresh_tokens = [
        row for row in _reset_tokens(db_session, email) if row[0] != _hash_token(expired_token)
    ]
    assert fresh_tokens, "no fresh reset token was recorded after the refusal"
    _, expires_at, used_at = fresh_tokens[-1]
    assert used_at is None
    assert _as_aware(expires_at) > datetime.now(UTC)
