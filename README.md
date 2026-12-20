# Suraksha Voice

Suraksha Voice is a voice-first prototype for checking a suspicious message before acting. It redacts common secrets on the device, sends the remaining text to a local rules API, and shows a cautious next step. Guardian messages open as drafts for the user to review.

**Live demo:** https://suraksha-voice-1.onrender.com/

**Demo video:** https://youtu.be/veHOzZaeGZ8

**Status:** early prototype. Free hosting may take up to a minute to wake on the first load.

## Run the prototype

Install Docker Desktop with Docker Compose, then from this folder run:

    docker compose up

Open http://localhost:5173. The first build needs an internet connection to download the base images and frontend packages. After startup, the app and API communicate through the Compose network. Stop with Ctrl+C; use docker compose down to remove the stopped containers.

## What is new in this version

- Voice-first flow: choose Speak message, and the app checks the message and reads the verdict aloud.
- Fewer false alarms: plain notices that point to your own app or branch, and genuine OTP notices, are no longer flagged. Risk wording still wins over reassurance.
- Speak a reply: say what you want to reply, review the draft, then copy or share it. Nothing is sent.
- Big language buttons, a demo scam message button, and a tap-to-call 1930 link.
- Call Guard bubble: put a call on speaker and it listens through the microphone, hints at the scam type (for example fake police or "digital arrest") and tells you to hang up. Audio is never saved. A website cannot record phone-call audio directly.
- "Already facing a cybercrime?" chooser with step-by-step guidance and one-tap 1930, in English, Hindi and Telugu.
- Opening page: language, theme, a single "I agree", microphone permission and a voice check happen once. After "Enter" nothing asks again. Your choices are remembered only on your device.
- Interactive look: bento layout, drifting dot-network background that follows the pointer, dark and light themes, animated risk gauge.
- Mobile Number Shield (version 11): check a caller's number and what they said, on the device. Knows India's 1600, 1601 and 140 series, flags foreign and fake-looking numbers, and never calls a number safe. See docs/PROTECTION_PLAN.md.
- Link Shield: our own phishing-link checker in three layers (address on the device, optional safe page check on the server, optional Google list). See docs/LINK_CHECK.md and docs/DESIGN.md.
- "Lost money?" help button opens the cybercrime guide in a side sheet.
- A "new version available" banner and no-cache headers, so deployments show up.
- One conversation panel: speak, type or paste. A story ("I got a call from my bank...") gets questions and advice; a pasted message gets a full message check. A demo button and a voice test button are inside it.
- Dark and light themes with a slowly drifting colour background; the choice is remembered.
- "How scammers trick people": one short scam story at a time (how it works, the red flag, what to do), with audio.
- Natural voices in three tiers: recorded clips, then a live online voice from the server, then the browser's own voice.
- Link checker bar: paste a link and see if it looks fake, with reasons, in your language. It never opens the link and works on the device (docs/LINK_CHECK.md).
- Natural Hindi and Telugu voices: pre-recorded clips with a browser-voice fallback (docs/VOICES.md).
- Scrolling cyber-safety tips panel.
- Fuller answers: after every check the app says why a message was flagged, what to do now, and offers a suggested reply, spoken aloud (a switch turns the audio off).
- Talk to Suraksha: describe what happened in your own words, by voice or typing, in Telugu, Hindi, English or a mix (also English letters like "bank nundi call vachindi"). It asks one or two questions, then answers in your language with what to do now, what not to do, and where to report. Hands-free mode keeps listening after each answer. Voice picker chooses the most natural installed voice for the language.
- (Earlier) Talk mode: hands-free conversation. Say a message or "I lost money" and the app answers by voice, then listens again until you say stop.
- See docs/FRESH_CHECK.md for honest before/after numbers, including what this version still gets wrong.

## Run it as one container, or put it online

```
docker build -t suraksha-voice .
docker run -p 7860:7860 suraksha-voice
```

Then open http://localhost:7860. The same Dockerfile deploys to a free Hugging Face Docker Space. See docs/DEPLOY.md.

## MVP flow

1. Read the consent notice. Checking sends redacted message text to the local API. Android Chrome speech recognition may process audio through Google; typing and pasting remain available.
2. Share text from another app, type/paste a message, or choose Speak message. Spoken messages are checked automatically and the verdict is read aloud; the recognized text stays editable.
3. Read the verdict and safety step on screen, or choose Read explanation aloud. English, Hindi, and Telugu safety templates are provided; Hindi and Telugu wording still needs native-speaker review.
4. Optionally speak a reply draft (copy or share it yourself), or save a trusted contact on this device and open a short SMS draft. Nothing sends automatically.

The PWA share target is intended for an installed Android Chrome PWA. Desktop is a development fallback. iOS is out of scope. Screenshot OCR, remote scanners, URL fetching, LLM explanations, and production-grade detection are not implemented.

## Safety and status

- Rules are a prototype and may miss scams. A no_warning_signs result is not proof that a message is genuine.
- Do not submit real messages, credentials, APKs, or private URLs to the demo.
- No database or server-side message storage is used. A trusted contact is kept in browser local storage on the device and can be deleted.
- Third-party URL scanning and network fetching are disabled.
- No accuracy, false-negative, or red-team result is claimed until measured.

See docs/SETUP.md for local development and docs/INDEX.md for the project documents.

