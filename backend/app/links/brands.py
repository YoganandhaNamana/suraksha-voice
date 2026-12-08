"""Names people are impersonated under, with the only addresses we know to be theirs.
Kept in step with BRANDS in frontend/src/pipeline/link-check.js (a test checks the domains match)."""

BRANDS = [
    ("SBI", ["sbi", "onlinesbi", "yonosbi"], ["sbi.co.in", "onlinesbi.sbi", "onlinesbi.com", "yonosbi.com", "sbicard.com", "sbilife.co.in", "sbimf.com"]),
    ("HDFC Bank", ["hdfc", "hdfcbank"], ["hdfcbank.com", "hdfc.com", "hdfclife.com", "hdfcsec.com", "hdfcergo.com"]),
    ("ICICI Bank", ["icici", "icicibank"], ["icicibank.com", "icici.com", "icicilombard.com", "iciciprulife.com", "icicidirect.com", "icicisecurities.com"]),
    ("Axis Bank", ["axisbank"], ["axisbank.com", "axisbank.co.in"]),
    ("Punjab National Bank", ["pnb", "pnbindia"], ["pnbindia.in", "netpnb.com"]),
    ("Bank of Baroda", ["bankofbaroda"], ["bankofbaroda.in", "bankofbaroda.com"]),
    ("Kotak", ["kotak"], ["kotak.com"]),
    ("Canara Bank", ["canarabank"], ["canarabank.com", "canarabank.in"]),
    ("Paytm", ["paytm"], ["paytm.com", "paytmbank.com"]),
    ("PhonePe", ["phonepe"], ["phonepe.com"]),
    ("Google Pay", ["googlepay", "gpay"], ["google.com", "google.co.in", "pay.google.com"]),
    ("NPCI / BHIM", ["npci", "bhim"], ["npci.org.in", "bhimupi.org.in"]),
    ("RBI", ["rbi"], ["rbi.org.in"]),
    ("Aadhaar / UIDAI", ["uidai", "aadhaar", "aadhar"], ["uidai.gov.in"]),
    ("Income Tax", ["incometax", "incometaxindia"], ["incometax.gov.in", "incometaxindia.gov.in"]),
    ("IRCTC", ["irctc"], ["irctc.co.in", "irctc.com", "irctctourism.com"]),
    ("India Post", ["indiapost"], ["indiapost.gov.in"]),
    ("Amazon", ["amazon", "amazonpay"], ["amazon.in", "amazon.com", "amazonpay.in", "amzn.in", "amzn.to"]),
    ("Flipkart", ["flipkart"], ["flipkart.com"]),
    ("Jio", ["jio"], ["jio.com", "myjio.com"]),
    ("Airtel", ["airtel"], ["airtel.in", "airtel.com"]),
    ("WhatsApp", ["whatsapp"], ["whatsapp.com", "whatsapp.net", "wa.me"]),
    ("FedEx", ["fedex"], ["fedex.com"]),
    ("DHL", ["dhl"], ["dhl.com"]),
    ("Blue Dart", ["bluedart"], ["bluedart.com"]),
    ("Microsoft", ["microsoft"], ["microsoft.com", "live.com", "office.com", "outlook.com", "microsoftonline.com", "microsoft365.com", "msn.com", "bing.com"]),
    ("Facebook", ["facebook"], ["facebook.com", "fb.com", "fb.me"]),
    ("Instagram", ["instagram"], ["instagram.com"]),
    ("YouTube", ["youtube"], ["youtube.com", "youtu.be"]),
    ("Telegram", ["telegram"], ["telegram.org", "t.me"]),
    ("Apple", ["icloud"], ["apple.com", "icloud.com"]),
    ("Netflix", ["netflix"], ["netflix.com"]),
    ("LinkedIn", ["linkedin"], ["linkedin.com"]),
    ("Wikipedia", ["wikipedia"], ["wikipedia.org"]),
]
OFFICIAL_SUFFIXES = (".gov.in", ".nic.in", ".bank.in", ".fin.in", ".sbi")
SECOND_LEVEL = {"co", "com", "org", "net", "gov", "nic", "ac", "edu", "res", "ltd", "plc"}


def registered_domain(host: str) -> str:
    labels = [label for label in host.lower().strip(".").split(".") if label]
    if len(labels) <= 2:
        return ".".join(labels)
    take = 3 if len(labels[-1]) == 2 and labels[-2] in SECOND_LEVEL else 2
    return ".".join(labels[-take:])


def official_brand(host: str) -> str | None:
    """The brand this address officially belongs to, or 'government' for restricted endings, else None."""
    registered = registered_domain(host)
    for name, _tokens, domains in BRANDS:
        if registered in domains:
            return name
    if any(("." + host.lower()).endswith(suffix) for suffix in OFFICIAL_SUFFIXES):
        return "government"
    return None


def brand_in_text(text: str) -> str | None:
    """A brand whose name appears in free text (a page title), as a whole word."""
    import re

    lowered = text.lower()
    for name, tokens, _domains in BRANDS:
        for token in tokens:
            if len(token) >= 3 and re.search(rf"(?<![a-z0-9]){re.escape(token)}(?![a-z0-9])", lowered):
                return name
    return None
