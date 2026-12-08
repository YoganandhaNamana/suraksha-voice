import os
from dataclasses import dataclass


@dataclass(frozen=True)
class RateLimitConfig:
    analyze_per_minute: int = 10
    links_per_minute: int = 5
    links_global_per_minute: int = 30

    @classmethod
    def from_environment(cls) -> "RateLimitConfig":
        demo = os.getenv("DEMO_PROFILE", "false").lower() == "true"
        defaults = (60, 30, 300) if demo else (10, 5, 30)
        return cls(
            analyze_per_minute=int(os.getenv("RATE_ANALYZE_PER_MIN", defaults[0])),
            links_per_minute=int(os.getenv("RATE_LINKS_PER_MIN", defaults[1])),
            links_global_per_minute=int(os.getenv("RATE_LINKS_GLOBAL_PER_MIN", defaults[2])),
        )



class SlidingLimiter:
    """Allows `limit` calls per `window` seconds for each key. In memory only, nothing is stored on disk."""

    def __init__(self, limit: int, window: float = 60.0, clock=None):
        import time
        from collections import defaultdict, deque

        self.limit, self.window = limit, window
        self._clock = clock or time.monotonic
        self._hits = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = self._clock()
        hits = self._hits[key]
        while hits and now - hits[0] > self.window:
            hits.popleft()
        if len(hits) >= self.limit:
            return False
        hits.append(now)
        if len(self._hits) > 5000:  # forget idle keys
            for old in [k for k, v in self._hits.items() if not v or now - v[-1] > self.window]:
                self._hits.pop(old, None)
        return True
