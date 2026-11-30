# Suraksha Voice

Suraksha Voice is a voice-first prototype for checking a suspicious message before acting. It redacts common secrets on the device, sends the remaining text to a local rules API, and shows a cautious next step. Guardian messages open as drafts for the user to review.

## Run the prototype

Install Docker Desktop with Docker Compose, then from this folder run:

    docker compose up

Open http://localhost:5173. The first build needs an internet connection to download the base images and frontend packages. After startup, the app and API communicate through the Compose network. Stop with Ctrl+C; use docker compose down to remove the stopped containers.

## What is new in this version

- Voice-first flow: choose Speak message, and the app checks the message and reads the verdict aloud.
- Fewer false alarms: plain notices that point to your own app or branch, and genuine OTP notices, are no longer flagged. Risk wording still wins over reassurance.
- Speak a reply: say what you want to reply, review the draft, then copy or share it. Nothing is sent.
- Big language buttons, a demo scam message button, and a tap-to-call 1930 link.
- See docs/FRESH_CHECK.md for honest before/after numbers, including what this version still gets wrong.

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

