"""
Anonymous reader identity.

The Next.js site gives each browser a random id (HttpOnly cookie) and sends
it as the X-Reader-Id header; only the site's server can call this API, so
the header can be trusted. We never store the id or the reader's IP as is,
only an HMAC keyed with AUTH_SECRET, which is enough to say "same browser"
for one-like-each and rate limits, but can't be reversed.
"""

import hashlib
import hmac
import re

from fastapi import Request

from app.core.config import get_settings
from app.core.rate_limit import client_ip

READER_ID = re.compile(r"^[A-Za-z0-9_-]{20,64}$")


def _keyed_hash(kind: str, value: str) -> str:
    key = get_settings().auth_secret.encode()
    return hmac.new(key, f"{kind}:{value}".encode(), hashlib.sha256).hexdigest()


def reader_hash(request: Request) -> str | None:
    reader_id = request.headers.get("x-reader-id", "")
    return _keyed_hash("reader", reader_id) if READER_ID.match(reader_id) else None


def ip_hash(request: Request) -> str:
    return _keyed_hash("ip", client_ip(request))
