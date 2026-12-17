import os
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Tuple

try:
    import redis  # type: ignore
except ImportError:
    redis = None


class RateLimiter:
    """Sliding-window rate limiter using Redis when available, with in-memory fallback."""

    def __init__(self, max_requests: int = 20, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._memory_buckets: Dict[str, Deque[float]] = defaultdict(deque)
        self._redis_client = None

        redis_url = os.getenv("REDIS_URL")
        if redis_url and redis is not None:
            try:
                client = redis.Redis.from_url(redis_url, decode_responses=True, socket_timeout=1.5)
                client.ping()
                self._redis_client = client
            except Exception:
                self._redis_client = None

    @property
    def backend(self) -> str:
        return "redis" if self._redis_client is not None else "in-memory"

    def allow(self, client_ip: str) -> Tuple[bool, int]:
        now = time.time()
        if self._redis_client is not None:
            try:
                key = f"ask_kushal:rl:{client_ip}"
                pipe = self._redis_client.pipeline()
                pipe.zremrangebyscore(key, 0, now - self.window_seconds)
                pipe.zadd(key, {str(now): now})
                pipe.zcard(key)
                pipe.expire(key, self.window_seconds)
                _, _, count, _ = pipe.execute()
                remaining = max(0, self.max_requests - int(count))
                return int(count) <= self.max_requests, remaining
            except Exception:
                # Fall back gracefully to in-memory
                pass

        bucket = self._memory_buckets[client_ip]
        cutoff = now - self.window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()
        if len(bucket) >= self.max_requests:
            return False, 0
        bucket.append(now)
        return True, max(0, self.max_requests - len(bucket))
