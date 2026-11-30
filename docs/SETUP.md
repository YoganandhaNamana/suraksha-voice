# Setup

## One-command demo

Requirements: Docker Desktop with Docker Compose, plus an internet connection for the first image and package download.

From the repository root:

    docker compose up

Then visit http://localhost:5173. Compose waits for the API health check before starting the web container. The frontend proxies API requests internally; no .env file or database setup is needed. Press Ctrl+C to stop, then run docker compose down to remove the containers.

## Development without Docker

- Python 3.11 or newer.
- Node.js 20.19+ or 22.12+ and npm.
- Android Chrome for installed-PWA and share-target checks; desktop is a development fallback.

Backend: create and activate a virtual environment in backend, run pip install -e ".[dev]", then run uvicorn app.main:app --reload --port 8000 from that directory.

Frontend: run npm ci and npm run dev from frontend. Vite proxies /api and /healthz to http://127.0.0.1:8000; set API_PROXY_TARGET if the API runs elsewhere.

## Privacy and demo notes

The app uses local deterministic rules only; remote scanning and URL fetching are disabled. Android Chrome speech recognition may process audio through Google. Do not speak OTPs, PINs, or passwords. The text box is the fallback if browser speech is unsupported or fails. The service worker provides a static safety card offline but does not analyze messages offline.

Use mock data. Never put real credentials in the repository. Hindi and Telugu safety templates need native-speaker review.

