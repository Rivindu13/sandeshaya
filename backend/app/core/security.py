"""
Password hashing, random tokens and login codes.

- Passwords: Argon2 via pwdlib (salted, slow on purpose).
- Session / reset tokens: 256-bit random values. Only their SHA-256 hash is
  stored, so a database leak doesn't reveal usable tokens.
- 6-digit login codes: stored as an HMAC keyed with AUTH_SECRET, so they
  can't be brute-forced from a leaked database without the secret.
"""

import hashlib
import hmac
import secrets

from pwdlib import PasswordHash

from app.core.config import get_settings

_password_hash = PasswordHash.recommended()

# Verified against when the email is unknown, so a wrong email takes as long
# as a wrong password (doesn't reveal which accounts exist).
_DUMMY_HASH = _password_hash.hash("not-a-real-password-placeholder")

PASSWORD_MIN_LENGTH = 10
PASSWORD_MAX_LENGTH = 128


def hash_password(password: str) -> str:
    return _password_hash.hash(password)


def verify_password(password: str, password_hash: str | None) -> bool:
    if not password_hash:
        _password_hash.verify(password, _DUMMY_HASH)
        return False
    return _password_hash.verify(password, password_hash)


def new_token() -> str:
    """A random URL-safe token for sessions and password links."""
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def new_login_code() -> str:
    """A random 6-digit code, e.g. "048213"."""
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_login_code(challenge_id: str, code: str) -> str:
    key = get_settings().auth_secret.encode("utf-8")
    message = f"{challenge_id}:{code}".encode("utf-8")
    return hmac.new(key, message, hashlib.sha256).hexdigest()


def codes_match(expected_hash: str, challenge_id: str, code: str) -> bool:
    return hmac.compare_digest(expected_hash, hash_login_code(challenge_id, code))


def mask_email(email: str) -> str:
    """"editor1@sandeshaya.lk" -> "e*****1@sandeshaya.lk"."""
    name, _, domain = email.partition("@")
    if len(name) <= 2:
        return f"{name[0]}*@{domain}"
    return f"{name[0]}{'*' * (len(name) - 2)}{name[-1]}@{domain}"
