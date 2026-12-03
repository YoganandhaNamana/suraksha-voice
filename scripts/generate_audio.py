"""Records natural voices for every sentence the app can speak (English, Hindi, Telugu).

Run ONCE on your own computer (it needs internet):

    pip install edge-tts
    python scripts/generate_audio.py

It reads frontend/audio-sentences.json and writes MP3 clips plus a manifest to frontend/public/audio/.
Commit those files and the app will play the recordings instead of robotic browser voices.
Already recorded sentences are skipped, so it is safe to run again after the text changes
(first run:  node scripts/harvest_sentences.mjs  to refresh the sentence list).

The voices come from Microsoft Edge's free online reading service through the open-source edge-tts tool.
That service is unofficial, so check its current terms before any commercial use. For production,
consider recording with a licensed text-to-speech service or a real voice actor.
"""
import argparse
import asyncio
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SENTENCES = ROOT / "frontend" / "audio-sentences.json"
OUT = ROOT / "frontend" / "public" / "audio"
MANIFEST = OUT / "manifest.json"
PREFERRED = {"en": ["en-IN-NeerjaNeural"], "hi": ["hi-IN-SwaraNeural"], "te": ["te-IN-ShrutiNeural"]}
LOCALE = {"en": "en-IN", "hi": "hi-IN", "te": "te-IN"}
RATE = "-4%"
CONCURRENCY = 4
ACRONYMS = ["OTP", "CVV", "UPI", "KYC", "APK", "SMS", "QR", "CBI", "PAN", "IFSC", "UIDAI", "RBI", "NPCI", "TRAI", "ATM", "IP", "DHL", "SBI", "HDFC", "ICICI", "PNB", "NPCI", "BHIM"]


def speakable(text: str) -> str:
    """Makes the text easier to say well. The app still looks the clip up by the ORIGINAL sentence."""
    out = text.replace("cybercrime.gov.in", "cybercrime dot gov dot in")
    for word in sorted(set(ACRONYMS), key=len, reverse=True):
        out = re.sub(rf"(?<![A-Za-z]){word}(?![A-Za-z])", " ".join(word), out)
    return out.replace("1930", "1 9 3 0")


def clip_name(lang: str, sentence: str) -> str:
    return f"{lang}/" + hashlib.sha1(f"{lang}|{sentence}".encode("utf-8")).hexdigest()[:16] + ".mp3"


async def choose_voice(edge_tts, lang: str) -> str | None:
    voices = await edge_tts.list_voices()
    names = {voice["ShortName"] for voice in voices}
    for name in PREFERRED[lang]:
        if name in names:
            return name
    pool = [voice for voice in voices if voice["Locale"].lower() == LOCALE[lang].lower()]
    female = [voice for voice in pool if voice.get("Gender") == "Female"]
    chosen = (female or pool or [None])[0]
    return chosen["ShortName"] if chosen else None


async def record(edge_tts, voice: str, sentence: str, path: Path, gate: asyncio.Semaphore) -> bool:
    async with gate:
        for attempt in range(4):
            try:
                path.parent.mkdir(parents=True, exist_ok=True)
                await edge_tts.Communicate(speakable(sentence), voice, rate=RATE).save(str(path))
                if path.exists() and path.stat().st_size > 500:
                    return True
            except Exception as error:  # network hiccups and rate limits are normal
                print(f"   retry {attempt + 1} for: {sentence[:40]!r} ({type(error).__name__})")
            await asyncio.sleep(1.5 * (attempt + 1))
        path.unlink(missing_ok=True)
        return False


async def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", choices=["en", "hi", "te"], action="append", help="only this language (repeat for more)")
    parser.add_argument("--limit", type=int, default=0, help="record only the first N sentences per language (for a quick test)")
    parser.add_argument("--dry-run", action="store_true", help="show what would be recorded; no internet needed")
    args = parser.parse_args()

    data = json.loads(SENTENCES.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    edge_tts = None
    if not args.dry_run:
        try:
            import edge_tts  # type: ignore
        except ImportError:
            print("Install the recorder first:  pip install edge-tts")
            return 2

    failures = 0
    for lang in args.lang or ["en", "hi", "te"]:
        sentences = data[lang][: args.limit or None]
        todo = [s for s in sentences if not (OUT / clip_name(lang, s)).exists()]
        print(f"[{lang}] {len(sentences)} sentences, {len(todo)} still to record")
        voice = None
        if not args.dry_run and todo:
            voice = await choose_voice(edge_tts, lang)
            if not voice:
                print(f"   No {LOCALE[lang]} voice found. Skipping {lang}.")
                failures += len(todo)
                continue
            print(f"   voice: {voice}")
        gate = asyncio.Semaphore(CONCURRENCY)
        if todo and not args.dry_run:
            results = await asyncio.gather(*(record(edge_tts, voice, s, OUT / clip_name(lang, s), gate) for s in todo))
            failures += results.count(False)
        manifest[lang] = {s: clip_name(lang, s) for s in sentences if (OUT / clip_name(lang, s)).exists()}
        print(f"   manifest has {len(manifest[lang])} clips")

    if not args.dry_run:
        OUT.mkdir(parents=True, exist_ok=True)
        MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("Done." if not failures else f"Done, but {failures} sentences failed. Run the script again to retry them.")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
