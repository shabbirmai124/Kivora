from collections import defaultdict, deque
from threading import Lock
import time

from fastapi import HTTPException, Request, status

from app.core.config import get_settings


class SlidingWindowRateLimiter:
    """Thread-safe in-memory sliding-window rate limiter keyed by client IP and bucket."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def check(self, key: str, max_requests: int, window_seconds: int) -> None:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            queue = self._hits[key]
            while queue and queue[0] <= cutoff:
                queue.popleft()
            if len(queue) >= max_requests:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Rate limit exceeded. Please wait before retrying.",
                )
            queue.append(now)

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


rate_limiter = SlidingWindowRateLimiter()


def enforce_rate_limit(bucket: str, max_requests: int | None = None):
    """FastAPI dependency factory enforcing sliding-window rate limits per route bucket."""

    def _dependency(request: Request) -> None:
        settings = get_settings()
        limit = max_requests if max_requests is not None else settings.RATE_LIMIT_MAX_REQUESTS
        client_host = request.client.host if request.client else "unknown"
        rate_limiter.check(
            key=f"{bucket}:{client_host}",
            max_requests=limit,
            window_seconds=settings.RATE_LIMIT_WINDOW_SECONDS,
        )

    return _dependency
