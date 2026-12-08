// Looks only at the TEXT of a web address, on the device. It never opens the link and sends nothing anywhere.
// It cannot prove a site is genuine: the best it can say is "no warning signs" or "looks like an official address".
// Ideas borrowed from the URL-only features of public phishing research (IP host, @ sign, length, shorteners,
// hyphens, subdomains, https, odd ports, risky endings), plus India-specific brand look-alike checks.

const BRANDS = [
  { name: "SBI", tokens: ["sbi", "onlinesbi", "yonosbi"], domains: ["sbi.co.in", "onlinesbi.sbi", "onlinesbi.com", "yonosbi.com", "sbicard.com", "sbilife.co.in", "sbimf.com"] },
  { name: "HDFC Bank", tokens: ["hdfc", "hdfcbank"], domains: ["hdfcbank.com", "hdfc.com", "hdfclife.com", "hdfcsec.com", "hdfcergo.com"] },
  { name: "ICICI Bank", tokens: ["icici", "icicibank"], domains: ["icicibank.com", "icici.com", "icicilombard.com", "iciciprulife.com", "icicidirect.com", "icicisecurities.com"] },
  { name: "Axis Bank", tokens: ["axisbank"], domains: ["axisbank.com", "axisbank.co.in"] },
  { name: "Punjab National Bank", tokens: ["pnb", "pnbindia"], domains: ["pnbindia.in", "netpnb.com"] },
  { name: "Bank of Baroda", tokens: ["bankofbaroda"], domains: ["bankofbaroda.in", "bankofbaroda.com"] },
  { name: "Kotak", tokens: ["kotak"], domains: ["kotak.com"] },
  { name: "Canara Bank", tokens: ["canarabank"], domains: ["canarabank.com", "canarabank.in"] },
  { name: "Paytm", tokens: ["paytm"], domains: ["paytm.com", "paytmbank.com"] },
  { name: "PhonePe", tokens: ["phonepe"], domains: ["phonepe.com"] },
  { name: "Google Pay", tokens: ["googlepay", "gpay"], domains: ["google.com", "google.co.in", "pay.google.com"] },
  { name: "NPCI / BHIM", tokens: ["npci", "bhim"], domains: ["npci.org.in", "bhimupi.org.in"] },
  { name: "RBI", tokens: ["rbi"], domains: ["rbi.org.in"] },
  { name: "Aadhaar / UIDAI", tokens: ["uidai", "aadhaar", "aadhar"], domains: ["uidai.gov.in"] },
  { name: "Income Tax", tokens: ["incometax", "incometaxindia"], domains: ["incometax.gov.in", "incometaxindia.gov.in"] },
  { name: "IRCTC", tokens: ["irctc"], domains: ["irctc.co.in", "irctc.com", "irctctourism.com"] },
  { name: "India Post", tokens: ["indiapost"], domains: ["indiapost.gov.in"] },
  { name: "Amazon", tokens: ["amazon", "amazonpay"], domains: ["amazon.in", "amazon.com", "amazonpay.in", "amzn.in", "amzn.to"] },
  { name: "Flipkart", tokens: ["flipkart"], domains: ["flipkart.com"] },
  { name: "Jio", tokens: ["jio"], domains: ["jio.com", "myjio.com"] },
  { name: "Airtel", tokens: ["airtel"], domains: ["airtel.in", "airtel.com"] },
  { name: "WhatsApp", tokens: ["whatsapp"], domains: ["whatsapp.com", "whatsapp.net", "wa.me"] },
  { name: "FedEx", tokens: ["fedex"], domains: ["fedex.com"] },
  { name: "DHL", tokens: ["dhl"], domains: ["dhl.com"] },
  { name: "Blue Dart", tokens: ["bluedart"], domains: ["bluedart.com"] },
  { name: "Microsoft", tokens: ["microsoft"], domains: ["microsoft.com", "live.com", "office.com", "outlook.com", "microsoftonline.com", "microsoft365.com", "msn.com", "bing.com"] },
  { name: "Facebook", tokens: ["facebook"], domains: ["facebook.com", "fb.com", "fb.me"] },
  { name: "Instagram", tokens: ["instagram"], domains: ["instagram.com"] },
  { name: "YouTube", tokens: ["youtube"], domains: ["youtube.com", "youtu.be"] },
  { name: "Telegram", tokens: ["telegram"], domains: ["telegram.org", "t.me"] },
  { name: "Apple", tokens: ["icloud"], domains: ["apple.com", "icloud.com"] },
  { name: "Netflix", tokens: ["netflix"], domains: ["netflix.com"] },
  { name: "LinkedIn", tokens: ["linkedin"], domains: ["linkedin.com"] },
  { name: "Wikipedia", tokens: ["wikipedia"], domains: ["wikipedia.org"] },
];
// Endings only given to government bodies and banks, so a scammer cannot register them.
const OFFICIAL_SUFFIXES = [".gov.in", ".nic.in", ".bank.in", ".fin.in", ".sbi"];

const SHORTENERS = new Set(["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "cutt.ly", "rb.gy", "tiny.cc", "shorturl.at", "rebrand.ly", "bl.ink", "buff.ly", "lnkd.in", "s.id", "t.ly", "v.gd", "bit.do", "adf.ly", "shorte.st", "clck.ru", "qr.ae", "1url.com", "tr.im", "j.mp", "x.co", "url4.eu", "snipurl.com", "short.to"]);
const RISKY_TLDS = new Set(["xyz", "top", "click", "link", "work", "support", "live", "icu", "cfd", "sbs", "rest", "zip", "mov", "cam", "tk", "ml", "ga", "cf", "gq", "monster", "buzz", "bid", "loan", "win", "men", "vip", "country", "stream", "download", "gdn"]);
const FREE_HOSTS = ["blogspot.com", "weebly.com", "wixsite.com", "000webhostapp.com", "netlify.app", "vercel.app", "pages.dev", "firebaseapp.com", "web.app", "glitch.me", "herokuapp.com", "onrender.com", "github.io", "sites.google.com", "forms.gle"];
const SECOND_LEVEL = new Set(["co", "com", "org", "net", "gov", "nic", "ac", "edu", "res", "ltd", "plc"]);
const DOWNLOAD_EXT = /\.(apk|exe|msi|scr|bat|cmd|jar|vbs|ps1|dmg|pkg)(\?|#|$)/i;
const LOGIN_WORDS = /(log-?in|sign-?in|verif(y|ication)|secure|update|kyc|refund|prize|reward|claim|gift|lottery|otp|password|passcode|unlock|suspend|blocked|reactivate|activate|aadhaar|pan-?card|billing|invoice|customs|clearance|redeem)/i;
const SHORT_SUFFIX_WORDS = /^(online|bank|secure|login|kyc|yono|netbanking|pay|card|update|verify|support|care|india|official|app|rewards?|offer|refund|help)$/;

const SUBSTITUTIONS = [[/0/g, "o"], [/1/g, "l"], [/3/g, "e"], [/5/g, "s"], [/rn/g, "m"], [/vv/g, "w"]];
const normalizeLabel = (label) => SUBSTITUTIONS.reduce((text, [pattern, to]) => text.replace(pattern, to), label);

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const next = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = next;
    }
  }
  return row[b.length];
}

export function registeredDomain(host) {
  const labels = host.split(".").filter(Boolean);
  if (labels.length <= 2) return labels.join(".");
  const [tld, second] = [labels[labels.length - 1], labels[labels.length - 2]];
  return (tld.length === 2 && SECOND_LEVEL.has(second) ? labels.slice(-3) : labels.slice(-2)).join(".");
}

function parse(raw) {
  let text = String(raw ?? "").trim().replace(/^<|>$/g, "").replace(/hxxp/gi, "http").replace(/\[\.\]|\(\.\)/g, ".").replace(/\s+/g, "");
  if (!text || text.length > 2048) return null;
  const explicitScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text);
  if (/^[a-z][a-z0-9+.-]*:/i.test(text) && !explicitScheme && !/^[a-z0-9.-]+:\d+/i.test(text)) return null;
  try {
    const url = new URL(explicitScheme ? text : `http://${text}`);
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname || !url.hostname.includes(".") && !/^\[/.test(url.hostname)) return null;
    return { url, explicitScheme, original: text };
  } catch { return null; }
}

const finding = (code, extra = {}) => ({ code, ...extra });

export function checkLink(raw) {
  const parsed = parse(raw);
  if (!parsed) return { status: "invalid", score: 0, findings: [finding("invalid_url")], host: "", registered: "", brand: null, official: false };
  const { url, explicitScheme, original } = parsed;
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const registered = registeredDomain(host);
  const labels = host.split(".");
  const tld = labels[labels.length - 1];
  const registeredLabel = registered.split(".")[0];
  const findings = [];
  let score = 0;
  const add = (code, weight, extra) => { findings.push({ ...finding(code, extra), weight }); score += weight; };

  const officialBrand = BRANDS.find((brand) => brand.domains.includes(registered));
  const officialSuffix = OFFICIAL_SUFFIXES.some((suffix) => host.endsWith(suffix) || ("." + host).endsWith(suffix));
  const isOfficial = Boolean(officialBrand || officialSuffix);

  // --- shape of the address ---
  const isIp = /^\[.*\]$/.test(host) || /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || /^\d{6,10}$/.test(host) || /^0x[0-9a-f]+$/i.test(host);
  if (isIp) add("ip_address_host", 3);
  if (/@/.test(original.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split(/[/?#]/)[0])) add("at_symbol", 3);
  if (labels.some((label) => label.startsWith("xn--"))) add("punycode_host", 4);
  else if (/[^\x00-\x7f]/.test(host)) add("non_ascii_host", 3);
  if (explicitScheme && url.protocol === "http:") add("http_not_https", 1);
  if (url.port && !["80", "443"].includes(url.port)) add("non_standard_port", 1);
  if (/\/\//.test(url.pathname + url.search)) add("double_slash_path", 1);
  if (original.length > 90) add("long_url", 1);
  if (/https/.test(host.replace(/^https?\./, "")) ) add("https_word_in_host", 3);
  if (DOWNLOAD_EXT.test(url.pathname) ) add("apk_download", 5);

  if (!isOfficial) {
    if (SHORTENERS.has(registered)) add("url_shortener", 2);
    if (labels.length - registered.split(".").length >= 3) add("many_subdomains", 2);
    if ((registeredLabel.match(/-/g) || []).length >= 2 || (host.match(/-/g) || []).length >= 3) add("hyphens_in_host", 1);
    if (RISKY_TLDS.has(tld)) add("risky_tld", 2, { tld: "." + tld });
    if (FREE_HOSTS.some((free) => registered === free || host.endsWith("." + free) || host === free)) add("free_hosting", 1);
    if (/(forms\.gle|docs\.google\.com)/.test(host + url.pathname) && /forms?/.test(host + url.pathname)) add("google_form", 2);
    if (LOGIN_WORDS.test(host) || LOGIN_WORDS.test(url.pathname + url.search)) add("login_words", 1);

    // Brand names inside someone else's domain, or look-alike spellings.
    const pieces = registeredLabel.split("-").filter(Boolean);
    const hostPieces = labels.slice(0, -1).flatMap((label) => label.split("-"));
    let branded = null;
    const matches = (piece, token) => (token.length >= 5 ? piece.includes(token)
      : piece === token || (piece.startsWith(token) && SHORT_SUFFIX_WORDS.test(piece.slice(token.length))) || (piece.endsWith(token) && SHORT_SUFFIX_WORDS.test(piece.slice(0, -token.length))));
    for (const brand of BRANDS) {
      for (const token of brand.tokens) {
        const exact = [...pieces, ...hostPieces].some((piece) => matches(piece, token));
        // Only after swapping look-alike characters (rn for m, 0 for o, 1 for l) does it match: a disguised spelling.
        const disguised = !exact && [...pieces, ...hostPieces].some((piece) => matches(normalizeLabel(piece), token));
        const near = !exact && !disguised && token.length >= 5 && pieces.some((piece) => piece !== token && Math.abs(piece.length - token.length) <= 2 && editDistance(normalizeLabel(piece), token) <= (token.length >= 8 ? 2 : 1));
        if (!branded && exact) branded = { brand, kind: "in_domain" };
        else if (!branded && (disguised || near)) branded = { brand, kind: "lookalike" };
      }
    }
    if (branded) add(branded.kind === "lookalike" ? "brand_lookalike" : "brand_in_fake_domain", branded.kind === "lookalike" ? 4 : 3, { brand: branded.brand.name });
  } else if (officialBrand) {
    findings.push({ ...finding("official_domain", { brand: officialBrand.name }), weight: 10 });
  } else {
    findings.push({ ...finding("gov_domain"), weight: 10 });
  }

  let status;
  if (score >= 5) status = "dangerous";
  else if (score >= 2) status = "suspicious";
  else if (isOfficial && !isIp) status = "looks_official";
  else status = "unverified";
  if (!findings.length) findings.push(finding("no_flags"));
  else if (status === "unverified" && score === 0) findings.push(finding("no_flags"));
  findings.sort((a, b) => (b.weight || 0) - (a.weight || 0)); // strongest warning first: it is the one that gets spoken
  return { status, score, findings, host, registered, brand: officialBrand?.name || null, official: isOfficial, openedLink: false };
}

export const LINK_BRANDS = BRANDS.map((brand) => brand.name);
export const LINK_RISKY_TLDS = [...RISKY_TLDS];

// ---- combining the layers into one risk reading ----
// points: address check + page check (+ Google list). 0 points is a calm reading, 5 or more is "likely fake".
export function combineRisk(address, scan = null, listed = false) {
  if (address.status === "invalid") return { status: "invalid", points: 0, percent: 0 };
  const content = scan && scan.ok ? scan.score : 0;
  const certificate = scan && !scan.ok && scan.reason === "certificate_problem" ? 2 : 0;
  const points = address.score + content + certificate + (listed ? 8 : 0);
  let status = "unverified";
  if (listed || points >= 5) status = "dangerous";
  else if (points >= 2) status = "suspicious";
  else if (address.status === "looks_official") status = "looks_official";
  let percent = Math.round(100 * (1 - Math.exp(-points / 5)));
  if (status === "looks_official") percent = Math.min(percent, 4);
  return { status, points, percent: Math.max(percent, 4) };
}

// Which group each address signal belongs to, for the breakdown view.
export const DIMENSIONS = {
  shape: ["ip_address_host", "at_symbol", "punycode_host", "non_ascii_host", "long_url", "double_slash_path", "non_standard_port", "https_word_in_host", "hyphens_in_host", "many_subdomains", "http_not_https"],
  where: ["url_shortener", "risky_tld", "free_hosting", "google_form", "apk_download"],
  who: ["brand_in_fake_domain", "brand_lookalike", "login_words", "official_domain", "gov_domain", "no_flags"],
};
