"""
Small in-memory rate limiter for login, code and password-reset requests.

It is per server process: good enough for the pilot (one API process). If
the API is ever run as several processes or servers, move this to Redis or
the database so the limits are shared.
"""

import time
from collections import defaultdict, deque
from threading import Lock

from fastapi import HTTPException, Request, status

_hits: dict[str, deque[float]] = defaultdict(deque)
_lock = Lock()


def check_rate_limit(key: str, limit: int, window_seconds: int) -> None:
    """Allow `limit` calls per `window_seconds` for this key, else HTTP 429."""
    now = time.monotonic()
    with _lock:
        hits = _hits[key]
        while hits and hits[0] <= now - window_seconds:
            hits.popleft()
        if len(hits) >= limit:
            retry_after = int(hits[0] + window_seconds - now) + 1
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many attempts. Please wait a few minutes and try again.",
                headers={"Retry-After": str(retry_after)},
            )
        hits.append(now)


def first_time(key: str, window_seconds: int) -> bool:
    """True the first time a key is seen within the window, then False until
    the window passes. Never raises (used to count a view only once)."""
    now = time.monotonic()
    with _lock:
        hits = _hits[key]
        while hits and hits[0] <= now - window_seconds:
            hits.popleft()
        if hits:
            return False
        hits.append(now)
        return True


def client_ip(request: Request) -> str:
    # The Next.js server forwards the reader's IP; fall back to the socket.
    forwarded = request.headers.get("x-forwarded-for", "")
    return forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")


def reset_rate_limits() -> None:
    """Only for tests."""
    with _lock:
        _hits.clear()
