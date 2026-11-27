"""
Outgoing email (sign-in codes, password links, invites).

- If SMTP is set up in backend/.env (e.g. a Gmail account with an App
  Password), emails are really sent.
- In development every email is ALSO written to backend/dev-emails.log
  (newest at the bottom), so you can always find a code even if sending fails.
- Outside development with no SMTP set up, sending fails loudly rather than
  silently dropping sign-in codes.
"""

import logging
import smtplib
import ssl
from datetime import datetime
from email.message import EmailMessage
from pathlib import Path

from app.core.config import get_settings

logger = logging.getLogger("sandeshaya.mail")

# Every message sent, newest last. Only used by tests.
sent_messages: list[dict[str, str]] = []

# Development only: a copy of every email (gitignored via *.log).
DEV_EMAIL_FILE = Path(__file__).resolve().parents[2] / "dev-emails.log"


def send_email(to: str, subject: str, body: str) -> None:
    sent_messages.append({"to": to, "subject": subject, "body": body})
    _deliver(to, subject, body)


def _write_dev_copy(to: str, subject: str, body: str, note: str) -> None:
    stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    message = (
        "\n" + "=" * 64
        + f"\n[DEV EMAIL] {stamp} ({note})\nTo: {to}\nSubject: {subject}\n\n{body}\n"
        + "=" * 64 + "\n"
    )
    print(message, flush=True)
    try:
        with DEV_EMAIL_FILE.open("a", encoding="utf-8") as f:
            f.write(message)
    except OSError:
        logger.warning("Could not write %s", DEV_EMAIL_FILE)


def _send_smtp(to: str, subject: str, body: str) -> None:
    settings = get_settings()
    msg = EmailMessage()
    msg["From"] = settings.smtp_from or settings.smtp_user
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(body)

    context = ssl.create_default_context()
    if settings.smtp_port == 465:
        with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, context=context, timeout=15) as server:
            server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(msg)
    else:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
            server.starttls(context=context)
            server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(msg)


def _deliver(to: str, subject: str, body: str) -> None:
    settings = get_settings()

    if settings.smtp_host and settings.smtp_user and settings.smtp_password:
        try:
            _send_smtp(to, subject, body)
            if settings.is_development:
                _write_dev_copy(to, subject, body, "also sent by email")
            return
        except (smtplib.SMTPException, OSError) as error:
            # Never log the password; the error text is enough to diagnose.
            logger.error("Sending email to %s failed: %s", to, error)
            if not settings.is_development:
                raise RuntimeError("Email could not be sent. Please try again shortly.") from error
            _write_dev_copy(to, subject, body, f"SENDING FAILED: {error}")
            return

    if settings.is_development:
        _write_dev_copy(to, subject, body, "not sent: no email service set up")
        return

    logger.error("No email provider configured; could not send %r to %s", subject, to)
    raise RuntimeError("Email delivery is not configured.")
