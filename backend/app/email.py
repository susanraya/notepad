"""Sends email through the configured provider (AC-004).

Reads its settings at call time, never stores them: SMTP_HOST, SMTP_PORT,
SMTP_USERNAME, SMTP_PASSWORD and EMAIL_FROM (see .env.example). When SMTP_HOST is
unset -- local dev, unit tests -- the message is logged instead of sent, so nothing
else has to be mocked and no sandbox needs real credentials.
"""

import logging
import os
import smtplib
from email.message import EmailMessage

logger = logging.getLogger(__name__)


def _setting(name: str) -> str:
    return os.getenv(name, "").strip()


def app_base_url() -> str:
    return _setting("APP_BASE_URL") or "http://localhost:5173"


def send_email(*, to: str, subject: str, body: str) -> None:
    """Sends `body` to `to` using the configured provider's credentials.

    Never raises on a missing configuration: an email that cannot be sent should
    not fail the request that triggered it (registration, a resend). A real send
    that fails is logged and swallowed the same way, so a provider outage never
    turns into a 500 for the caller.
    """
    host = _setting("SMTP_HOST")
    if not host:
        logger.info("email provider not configured; logging instead of sending to %s", to)
        logger.info("%s\n%s", subject, body)
        return

    message = EmailMessage()
    message["From"] = _setting("EMAIL_FROM") or _setting("SMTP_USERNAME")
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)

    try:
        port = int(_setting("SMTP_PORT") or "587")
        username = _setting("SMTP_USERNAME")
        pw = _setting("SMTP_PASSWORD")
        with smtplib.SMTP(host, port, timeout=10) as smtp:
            smtp.starttls()
            if username and pw:
                smtp.login(username, pw)
            smtp.send_message(message)
    except (OSError, smtplib.SMTPException, ValueError):
        # ValueError also covers a misconfigured SMTP_PORT (e.g. a non-numeric or
        # placeholder value): a bad setting must never turn into a 500 for the caller
        # any more than an unreachable provider does.
        logger.exception("could not send email to %s", to)
