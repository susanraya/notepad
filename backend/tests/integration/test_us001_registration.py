"""Registration: new account creation, duplicate email rejection, weak password rejection.

Covers AC-001, AC-002, AC-003 via POST /auth/register.
"""

from fastapi.testclient import TestClient


def test_tc001_register_with_new_email_and_strong_password(client: TestClient) -> None:
    response = client.post(
        "/auth/register",
        json={"email": "alice@example.com", "password": "P@ssword123!"},
    )

    assert response.status_code == 201, response.text
    body = response.json()
    assert body["email"] == "alice@example.com"
    assert "id" in body
    # The caller is told to verify their email before they can use the app.
    assert "verify" in body["message"].lower()
    # The password is never echoed back in the response.
    assert "password" not in body


def test_tc003_register_rejected_for_already_registered_email(client: TestClient) -> None:
    first = client.post(
        "/auth/register",
        json={"email": "carol@example.com", "password": "AnotherPass1!"},
    )
    assert first.status_code == 201, first.text

    second = client.post(
        "/auth/register",
        json={"email": "carol@example.com", "password": "AnotherPass1!"},
    )

    assert second.status_code == 409, second.text
    assert "already" in second.text.lower() or "exists" in second.text.lower()


def test_tc005_register_rejected_for_weak_password(client: TestClient) -> None:
    response = client.post(
        "/auth/register",
        json={"email": "evan@example.com", "password": "1234"},
    )

    assert response.status_code == 422, response.text
    assert "password" in response.text.lower()
