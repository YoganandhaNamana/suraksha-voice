"""Opt-in "page check". The server opens the page ONCE, without running any of its code, and looks for
phishing behaviour in the HTML, much like the research behind the Phishing Website Detection project
(eval/unescape/escape, document.write, hidden iframes, hex escapes, cookie access, redirects), plus
login-form checks that are common in real phishing kits.

Safety rules: only http/https on ports 80 and 443, no credentials in the address, every address the page
points to (and every redirect) must resolve to a public internet address, the connection is pinned to the
address we checked (no DNS tricks), no cookies, no JavaScript is run, 400 KB maximum, 6 second limit.
"""
import asyncio
import http.client
import ipaddress
import re
import socket
import ssl
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit

from app.links.brands import brand_in_text, official_brand, registered_domain

MAX_BYTES = 400_000
TIMEOUT = 6
MAX_REDIRECTS = 3
ALLOWED_PORTS = {80, 443}
USER_AGENT = "SurakshaVoice-LinkScan/1.0 (safe fetch: no scripts are run)"


class Refused(Exception):
    """The address is not allowed to be opened. `reason` is a short code."""

    def __init__(self, reason: str):
        super().__init__(reason)
        self.reason = reason


class Failed(Exception):
    """The page could not be read. `reason` is a short code."""

    def __init__(self, reason: str):
        super().__init__(reason)
        self.reason = reason


# ---------------------------------------------------------------- address safety
def _is_public(address: str) -> bool:
    try:
        ip = ipaddress.ip_address(address)
    except ValueError:
        return False
    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped:
        ip = ip.ipv4_mapped
    return ip.is_global


def _plain_ip(host: str) -> str | None:
    """Understands tricks like 2130706433, 0x7f000001 and 017700000001 for 127.0.0.1."""
    text = host.strip("[]")
    try:
        return str(ipaddress.ip_address(text))
    except ValueError:
        pass
    try:
        number = int(text, 0) if re.fullmatch(r"0[xX][0-9a-fA-F]+|\d+", text) else None
        if number is not None and 0 <= number <= 0xFFFFFFFF:
            return str(ipaddress.IPv4Address(number))
    except ValueError:
        pass
    return None


def check_target(url: str, resolver=socket.getaddrinfo):
    """Returns (scheme, host, port, path_with_query, [public addresses]) or raises Refused."""
    text = url.strip()
    if not re.match(r"^https?://", text, re.IGNORECASE):
        text = "http://" + text
    try:
        parts = urlsplit(text)
        port = parts.port
    except ValueError:
        raise Refused("bad_url")
    scheme = parts.scheme.lower()
    host = (parts.hostname or "").lower()
    if scheme not in ("http", "https") or not host or "@" in parts.netloc:
        raise Refused("bad_url")
    port = port or (443 if scheme == "https" else 80)
    if port not in ALLOWED_PORTS:
        raise Refused("blocked_port")
    literal = _plain_ip(host)
    if literal:
        if not _is_public(literal):
            raise Refused("blocked_address")
        addresses = [literal]
    else:
        if "." not in host or " " in host:
            raise Refused("bad_url")
        try:
            host = host.encode("idna").decode("ascii")
            infos = resolver(host, port, type=socket.SOCK_STREAM)
        except (UnicodeError, socket.gaierror, OSError):
            raise Failed("unreachable")
        addresses = sorted({info[4][0] for info in infos})
        if not addresses or not all(_is_public(address) for address in addresses):
            raise Refused("blocked_address")
    path = (parts.path or "/") + (("?" + parts.query) if parts.query else "")
    return scheme, host, port, path, addresses


class _PinnedHTTP(http.client.HTTPConnection):
    def __init__(self, host, port, ip, timeout):
        super().__init__(host, port, timeout=timeout)
        self._ip = ip

    def connect(self):
        self.sock = socket.create_connection((self._ip, self.port), self.timeout)


class _PinnedHTTPS(http.client.HTTPSConnection):
    def __init__(self, host, port, ip, timeout, context):
        super().__init__(host, port, timeout=timeout, context=context)
        self._ip = ip

    def connect(self):
        sock = socket.create_connection((self._ip, self.port), self.timeout)
        self.sock = self._context.wrap_socket(sock, server_hostname=self.host)


def _fetch_once(scheme, host, port, path, ip):
    """One request to the checked address. Returns (status, headers, body_bytes)."""
    if scheme == "https":
        connection = _PinnedHTTPS(host, port, ip, TIMEOUT, ssl.create_default_context())
    else:
        connection = _PinnedHTTP(host, port, ip, TIMEOUT)
    try:
        connection.request("GET", path, headers={"Host": host, "User-Agent": USER_AGENT, "Accept": "text/html,*/*;q=0.5", "Accept-Encoding": "identity", "Connection": "close"})
        response = connection.getresponse()
        body = response.read(MAX_BYTES + 1)
        return response.status, {key.lower(): value for key, value in response.getheaders()}, body
    except ssl.SSLCertVerificationError:
        raise Failed("certificate_problem")
    except (socket.timeout, TimeoutError):
        raise Failed("timeout")
    except (OSError, http.client.HTTPException):
        raise Failed("unreachable")
    finally:
        connection.close()


def fetch_page(url, resolver=socket.getaddrinfo, fetcher=_fetch_once):
    """Follows at most three redirects, checking every hop. Returns a dict with the final page."""
    chain = []
    current = url
    for _ in range(MAX_REDIRECTS + 1):
        scheme, host, port, path, addresses = check_target(current, resolver)
        status, headers, body = fetcher(scheme, host, port, path, addresses[0])
        shown = f"{scheme}://{host}{'' if port in (80, 443) else ':' + str(port)}{path}"
        chain.append(shown)
        if status in (301, 302, 303, 307, 308) and headers.get("location"):
            current = urljoin(shown, headers["location"])
            continue
        if len(body) > MAX_BYTES:
            raise Failed("too_large")
        content_type = headers.get("content-type", "")
        if status >= 400:
            raise Failed("http_error")
        if "html" not in content_type.lower() and "text" not in content_type.lower() and body[:1] != b"<":
            raise Failed("not_a_web_page")
        charset = re.search(r"charset=([\w-]+)", content_type, re.IGNORECASE)
        try:
            html = body.decode(charset.group(1) if charset else "utf-8", errors="ignore")
        except LookupError:
            html = body.decode("utf-8", errors="ignore")
        return {"final_url": shown, "chain": chain, "status": status, "html": html}
    raise Failed("too_many_redirects")


# ---------------------------------------------------------------- what the page does
class _Collector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title, self._in_title = "", False
        self.forms, self.inputs, self.iframes, self.anchors, self.metas = [], [], [], [], []
        self.scripts_src, self.inline, self.icons = [], [], []
        self._in_script = False
        self._form = None
        self._buffer = []

    def handle_starttag(self, tag, attrs):
        a = {key: (value or "") for key, value in attrs}
        if tag == "title":
            self._in_title = True
        elif tag == "form":
            self._form = {"action": a.get("action", ""), "method": a.get("method", "get").lower(), "inputs": []}
            self.forms.append(self._form)
        elif tag == "input":
            item = {"type": a.get("type", "text").lower(), "text": " ".join(a.get(k, "") for k in ("name", "id", "placeholder", "autocomplete", "aria-label")).lower()}
            self.inputs.append(item)
            if self._form is not None:
                self._form["inputs"].append(item)
        elif tag == "iframe":
            self.iframes.append(a)
        elif tag == "a":
            self.anchors.append(a.get("href", "").strip())
        elif tag == "meta":
            self.metas.append(a)
        elif tag == "script":
            if a.get("src"):
                self.scripts_src.append(a["src"])
            self._in_script = True
            self._buffer = []
        elif tag == "link" and "icon" in a.get("rel", "").lower():
            self.icons.append(a.get("href", ""))
        for key, value in attrs:
            if key and key.startswith("on") and value:
                self.inline.append(value)

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag == "form":
            self._form = None
        elif tag == "script" and self._in_script:
            self._in_script = False
            self.inline.append("".join(self._buffer))

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        elif self._in_script:
            self._buffer.append(data)


SECRET_WORDS = re.compile(r"otp|one.?time|\bpin\b|cvv|cvc|aadhaar|aadhar|card.?number|cardno|expiry|upi.?pin|atm", re.IGNORECASE)
HIDDEN_SIZE = re.compile(r"^\s*[01](px)?\s*$")


def _count(pattern: str, text: str) -> int:
    return len(re.findall(pattern, text))


def analyze_html(html: str, final_url: str) -> dict:
    """Pure function: HTML text in, findings out. Weights add up to a score like the address check."""
    parser = _Collector()
    try:
        parser.feed(html[:MAX_BYTES])
        parser.close()
    except Exception:  # broken markup is common on scam pages; use what was parsed
        pass
    page_host = urlsplit(final_url).hostname or ""
    page_registered = registered_domain(page_host)
    official = official_brand(page_host)
    script_text = "\n".join(parser.inline)[:300_000]
    findings = []

    def add(code, weight, detail=None):
        findings.append({"code": code, "weight": weight, **({"detail": detail} if detail else {})})

    # Login forms
    password_forms = [f for f in parser.forms if any(i["type"] == "password" for i in f["inputs"])]
    password_fields = sum(1 for i in parser.inputs if i["type"] == "password")
    if not official:
        for form in password_forms:
            action = urlsplit(urljoin(final_url, form["action"])) if form["action"] else None
            if action and action.hostname and registered_domain(action.hostname) != page_registered:
                add("form_posts_elsewhere", 4, registered_domain(action.hostname))
                break
        if any(urljoin(final_url, f["action"] or "").startswith("http://") for f in password_forms) or (password_forms and final_url.startswith("http://")):
            add("password_over_http", 3)
        secret_inputs = [i for i in parser.inputs if i["type"] != "hidden" and SECRET_WORDS.search(i["text"])]
        if secret_inputs:
            add("asks_secret_fields", 3 if len(secret_inputs) >= 2 or any(re.search("cvv|cvc|pin|card", i["text"]) for i in secret_inputs) else 2)
        title_brand = brand_in_text(parser.title)
        if title_brand and (password_fields or secret_inputs):
            add("brand_title_mismatch", 3, title_brand)

    # Hidden or sneaky frames (the research counts iframes too)
    hidden = [f for f in parser.iframes if HIDDEN_SIZE.match(f.get("width", "x")) or HIDDEN_SIZE.match(f.get("height", "x")) or re.search(r"display\s*:\s*none|visibility\s*:\s*hidden|width\s*:\s*[01]px|height\s*:\s*[01]px", f.get("style", ""), re.IGNORECASE)]
    if hidden:
        add("hidden_iframe", 2)
    elif len(parser.iframes) >= 3:
        add("many_iframes", 1)

    # Script tokens named in the research dataset
    eval_like = _count(r"\beval\s*\(", script_text) + _count(r"\bunescape\s*\(", script_text) + _count(r"\batob\s*\(", script_text) + _count(r"String\.fromCharCode", script_text)
    hex_escapes = _count(r"\\x[0-9a-fA-F]{2}", script_text)
    if (eval_like >= 2) or (eval_like >= 1 and hex_escapes >= 20) or hex_escapes >= 60:
        add("obfuscated_script", 2)
    if _count(r"document\.write\s*\(\s*(unescape|atob|decodeURI)", script_text):
        add("hidden_page_content", 2)
    if re.search(r"contextmenu[\s\S]{0,80}(return\s+false|preventDefault)|oncontextmenu\s*=\s*[\"']?\s*return\s+false", html[:MAX_BYTES], re.IGNORECASE):
        add("right_click_blocked", 1)
    if _count(r"window\.status\s*=", script_text):
        add("status_bar_trick", 1)
    if _count(r"window\.open\s*\(", script_text) >= 1:
        add("popup_window", 1)
    if _count(r"document\.cookie", script_text) and not official and password_fields:
        add("reads_cookies", 1)

    # Redirects hidden in the page
    for meta in parser.metas:
        if meta.get("http-equiv", "").lower() == "refresh":
            target = re.search(r"url\s*=\s*['\"]?([^'\";]+)", meta.get("content", ""), re.IGNORECASE)
            if target:
                dest = urlsplit(urljoin(final_url, target.group(1).strip()))
                if dest.hostname and registered_domain(dest.hostname) != page_registered:
                    add("meta_refresh_elsewhere", 2)
                    break
    if re.search(r"(window\.)?location(\.href)?\s*=\s*['\"]https?://", script_text) and len(html) < 6000 and not official:
        add("script_redirect", 2)

    # Link patterns
    anchors = parser.anchors
    empty = sum(1 for href in anchors if href in ("", "#") or href.lower().startswith("javascript:"))
    if len(anchors) >= 8 and empty / len(anchors) >= 0.5:
        add("placeholder_links", 1)
    external_scripts = {registered_domain(urlsplit(urljoin(final_url, src)).hostname or "") for src in parser.scripts_src}
    external_scripts.discard(page_registered)
    external_scripts.discard("")
    if len(external_scripts) >= 6:
        add("many_outside_scripts", 1)
    for icon in parser.icons:
        host = urlsplit(urljoin(final_url, icon)).hostname or ""
        if host and registered_domain(host) != page_registered and official_brand(host):
            add("copied_icon", 2, official_brand(host))
            break

    facts = {"forms": len(parser.forms), "password_fields": password_fields, "iframes": len(parser.iframes), "scripts": len(parser.scripts_src) + sum(1 for s in parser.inline if s.strip()), "links": len(anchors), "title": parser.title.strip()[:120]}
    findings.sort(key=lambda item: -item["weight"])
    return {"score": sum(item["weight"] for item in findings), "findings": findings, "facts": facts}


# ---------------------------------------------------------------- the one call the API makes
_gate = asyncio.Semaphore(3)


async def scan(url: str) -> dict:
    """Never raises for expected problems; returns {"ok": False, "reason": code} instead."""
    async with _gate:
        try:
            page = await asyncio.to_thread(fetch_page, url)
        except Refused as error:
            return {"ok": False, "reason": error.reason}
        except Failed as error:
            return {"ok": False, "reason": error.reason}
    result = analyze_html(page["html"], page["final_url"])
    return {"ok": True, "final_url": page["final_url"], "chain": page["chain"], "status": page["status"], **result}
