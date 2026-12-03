import os
import threading
import time
from collections import defaultdict, deque
from fastapi import HTTPException, Request

RATE_LIMIT_ENABLED = os.getenv("RATE_LIMIT_ENABLED", "true").strip().lower() in (
    "1",
    "true",
    "yes",
)


class SlidingWindowRateLimiter:
    """Thread-safe in-memory sliding-window rate limiter suitable for single-worker cloud deployments."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str, max_requests: int, window_seconds: int) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            q = self._hits[key]
            while q and q[0] <= cutoff:
                q.popleft()
            if len(q) >= max_requests:
                retry_after = max(1, int(window_seconds - (now - q[0])))
                return False, retry_after
            q.append(now)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


limiter = SlidingWindowRateLimiter()


def get_client_ip(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        first_ip = forwarded_for.split(",")[0].strip()
        if first_ip:
            return first_ip
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def rate_limit(max_requests: int, window_seconds: int = 60, scope: str = "global"):
    """FastAPI dependency enforcing per-IP sliding-window request limits."""

    def dependency(request: Request) -> None:
        if not RATE_LIMIT_ENABLED:
            return
        ip = get_client_ip(request)
        key = f"{scope}:{ip}"
        allowed, retry_after = limiter.check(key, max_requests, window_seconds)
        if not allowed:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please wait a moment before trying again.",
                headers={"Retry-After": str(retry_after)},
            )

    return dependency
