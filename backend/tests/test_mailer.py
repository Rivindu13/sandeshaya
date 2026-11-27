"""Email sending: real SMTP when set up, the dev log file otherwise."""

import smtplib

import pytest

from app.core.config import get_settings
from app.services import mailer


class FakeSMTP:
    sent: list = []
    fail = False

    def __init__(self, host, port, timeout=None):
        self.host, self.port = host, port

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def starttls(self, context=None):
        self.tls = True

    def login(self, user, password):
        if FakeSMTP.fail:
            raise smtplib.SMTPAuthenticationError(535, b"Username and Password not accepted")
        self.user = user

    def send_message(self, msg):
        FakeSMTP.sent.append((self.host, self.port, self.user, msg["To"], msg["Subject"], msg.get_content()))


@pytest.fixture
def smtp(monkeypatch, tmp_path):
    """Real _deliver (conftest replaces it), a fake SMTP server and a temp log file."""
    FakeSMTP.sent, FakeSMTP.fail = [], False
    monkeypatch.setattr(mailer, "_deliver", _real_deliver)
    monkeypatch.setattr(smtplib, "SMTP", FakeSMTP)
    monkeypatch.setattr(mailer, "DEV_EMAIL_FILE", tmp_path / "dev-emails.log")
    return tmp_path / "dev-emails.log"


_real_deliver = mailer._deliver  # captured at import, before conftest swaps it per test


def configure(monkeypatch, **values):
    settings = get_settings()
    for key, value in values.items():
        monkeypatch.setattr(settings, key, value)


def test_sends_through_smtp_when_set_up(monkeypatch, smtp):
    configure(monkeypatch, smtp_host="smtp.gmail.com", smtp_port=587,
              smtp_user="newsroom@gmail.com", smtp_password="app-password", environment="development")
    mailer.send_email("editor@example.com", "Your code: 123456", "Your sign-in code is 123456")
    assert FakeSMTP.sent == [("smtp.gmail.com", 587, "newsroom@gmail.com", "editor@example.com",
                              "Your code: 123456", "Your sign-in code is 123456\n")]
    assert "also sent by email" in smtp.read_text(encoding="utf-8")  # dev copy kept


def test_without_smtp_development_writes_the_log_file(monkeypatch, smtp):
    configure(monkeypatch, smtp_host="smtp.gmail.com", smtp_user="", smtp_password="", environment="development")
    mailer.send_email("editor@example.com", "Code", "Your sign-in code is 654321")
    assert FakeSMTP.sent == []
    log = smtp.read_text(encoding="utf-8")
    assert "654321" in log and "no email service set up" in log


def test_failed_sending_falls_back_to_the_log_in_development(monkeypatch, smtp):
    configure(monkeypatch, smtp_host="smtp.gmail.com", smtp_user="u@gmail.com", smtp_password="wrong",
              environment="development")
    FakeSMTP.fail = True
    mailer.send_email("editor@example.com", "Code", "Your sign-in code is 111222")
    log = smtp.read_text(encoding="utf-8")
    assert "SENDING FAILED" in log and "111222" in log
    assert "wrong" not in log  # the SMTP password is never written out


def test_outside_development_missing_email_fails_loudly(monkeypatch, smtp):
    configure(monkeypatch, smtp_host="", smtp_user="", smtp_password="", environment="production")
    with pytest.raises(RuntimeError):
        mailer.send_email("editor@example.com", "Code", "x")
