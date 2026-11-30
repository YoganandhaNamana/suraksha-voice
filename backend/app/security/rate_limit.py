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

