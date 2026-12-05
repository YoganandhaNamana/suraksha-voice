"""Optional lookup against Google Safe Browsing (free for non-commercial use, needs an API key).
It runs only when SAFE_BROWSING_API_KEY is set on the server AND the person taps the button, because it sends the link to Google.
Nothing is stored. The key is never put in the repository: set it as an environment variable on the host.
"""
import asyncio
import json
import os
import urllib.request
from urllib.parse import urlsplit

ENDPOINT = "https://safebrowsing.googleapis.com/v4/threatMatches:find"
THREATS = ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"]


class Unavailable(Exception):
    """No key is set, or Google could not be reached."""


def is_available() -> bool:
    return bool(os.getenv("SAFE_BROWSING_API_KEY"))


def normalize(url: str) -> str:
    text = url.strip()
    if not text.lower().startswith(("http://", "https://")):
        text = "http://" + text
    parts = urlsplit(text)
    if not parts.hostname or "." not in parts.hostname:
        raise ValueError("not a web address")
    return text


def _lookup(url: str, key: str) -> dict:
    body = {
        "client": {"clientId": "suraksha-voice", "clientVersion": "0.1"},
        "threatInfo": {"threatTypes": THREATS, "platformTypes": ["ANY_PLATFORM"], "threatEntryTypes": ["URL"], "threatEntries": [{"url": url}]},
    }
    request = urllib.request.Request(f"{ENDPOINT}?key={key}", data=json.dumps(body).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(request, timeout=8) as response:  # noqa: S310 - fixed https endpoint
        return json.load(response)


async def lookup(url: str) -> dict:
    key = os.getenv("SAFE_BROWSING_API_KEY")
    if not key:
        raise Unavailable
    try:
        data = await asyncio.to_thread(_lookup, normalize(url), key)
    except ValueError:
        raise
    except Exception as error:  # never include the key or the raw error in the answer
        raise Unavailable from error
    matches = data.get("matches") or []
    return {"listed": bool(matches), "threats": sorted({match.get("threatType", "UNKNOWN") for match in matches})}
