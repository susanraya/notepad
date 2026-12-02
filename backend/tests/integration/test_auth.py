"""Sign-in, proved on the test database. Part of the scaffold's test kit.

The `auth_client` fixture (tests/conftest.py) signs in the same way, so a failure here
explains a failure in every test that uses it.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user
from app.seed import seed


def test_a_signed_in_user_reads_their_profile(auth_client: TestClient) -> None:
    response = auth_client.get("/auth/me")

    assert response.status_code == 200
    assert response.json()["role"] == USER_ROLE


def test_without_a_token_the_profile_is_refused(client: TestClient) -> None:
    assert client.get("/auth/me").status_code == 401


def _email() -> str:
    """A new address per test: the database may already hold users the app seeded."""
    return f"kit-{uuid4().hex[:12]}@example.com"


def test_a_wrong_password_is_refused(client: TestClient, db_session: Session) -> None:
    email = _email()
    ensure_user(db_session, email=email, password=secrets.token_urlsafe(), role=USER_ROLE)

    response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe()}
    )

    assert response.status_code == 401


def test_the_seed_makes_its_users_once(db_session: Session) -> None:
    settings = {
        "BOOTSTRAP_ADMIN_EMAIL": _email(),
        "BOOTSTRAP_ADMIN_PASSWORD": secrets.token_urlsafe(),
        "SMOKE_TEST_EMAIL": _email(),
        "SMOKE_TEST_PASSWORD": secrets.token_urlsafe(),
    }

    assert seed(db_session, settings) == 2
    assert seed(db_session, settings) == 0


# US-003: sign in with email and password (AC-007, AC-008, AC-009).


def test_tc014_verified_user_signs_in_with_correct_credentials(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login = client.post("/auth/login", json={"email": email, "password": pw})

    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    assert tok

    me = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})

    assert me.status_code == 200, me.text
    assert me.json()["email"] == email


def test_tc016_sign_in_refused_for_correct_email_with_wrong_password(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    ensure_user(db_session, email=email, password=secrets.token_urlsafe(16), role=USER_ROLE)

    response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe(16)}
    )

    assert response.status_code == 401, response.text
    assert "password" not in response.text.lower()


def test_tc017_sign_in_refused_for_unknown_email_same_generic_message(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    ensure_user(db_session, email=email, password=secrets.token_urlsafe(16), role=USER_ROLE)
    wrong_password_response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe(16)}
    )
    assert wrong_password_response.status_code == 401, wrong_password_response.text

    unknown_email_response = client.post(
        "/auth/login",
        json={"email": _email(), "password": secrets.token_urlsafe(16)},
    )

    assert unknown_email_response.status_code == 401, unknown_email_response.text
    assert unknown_email_response.json() == wrong_password_response.json()


def test_tc019_unverified_account_is_told_to_verify_email_on_sign_in_attempt(
    client: TestClient,
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    register = client.post("/auth/register", json={"email": email, "password": pw})
    assert register.status_code == 201, register.text

    response = client.post("/auth/login", json={"email": email, "password": pw})

    assert response.status_code != 200, response.text
    assert "verif" in response.text.lower()


def test_tc020_resend_verification_for_an_existing_unverified_account(
    client: TestClient,
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    register = client.post("/auth/register", json={"email": email, "password": pw})
    assert register.status_code == 201, register.text
    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code != 200, login.text

    response = client.post("/auth/resend-verification", json={"email": email})

    assert response.status_code == 200, response.text
    assert response.json()["message"]


def test_tc021_resend_verification_gives_identical_generic_message_for_unknown_email(
    client: TestClient,
) -> None:
    existing_email = _email()
    pw = secrets.token_urlsafe(16)
    register = client.post("/auth/register", json={"email": existing_email, "password": pw})
    assert register.status_code == 201, register.text
    existing_response = client.post("/auth/resend-verification", json={"email": existing_email})
    assert existing_response.status_code == 200, existing_response.text

    ghost_response = client.post("/auth/resend-verification", json={"email": _email()})

    assert ghost_response.status_code == 200, ghost_response.text
    assert ghost_response.json() == existing_response.json()
