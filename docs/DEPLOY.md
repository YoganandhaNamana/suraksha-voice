# Deploying a public live link (free)

The app is one container: the web app and the API together (root `Dockerfile`). `docker compose up` is unchanged and still the main way to run it locally.

## Option A: Hugging Face Space (recommended, free, no card)

Free CPU Spaces give 2 vCPU and 16 GB RAM, run Docker, serve HTTPS (needed for the microphone), and go to sleep after about 48 hours without visitors. The first visit after sleep takes roughly a minute to wake. Check the current Hugging Face limits before relying on this.

1. Make a free account at huggingface.co, then create a Space: **New Space**, name `suraksha-voice`, SDK **Docker** (Blank), hardware **CPU basic (free)**, visibility **Public**.
2. Make a token: huggingface.co/settings/tokens, **New token**, type **Write**. Treat it like a password and never commit it.
3. In a SEPARATE folder, so your GitHub README stays unchanged:
   ```
   cd /d C:\dev
   git clone C:\dev\suraksha-test space-copy
   cd space-copy
   copy /Y deploy\huggingface\README.md README.md
   git add README.md
   git commit -m "Hugging Face Space config"
   git remote add space https://huggingface.co/spaces/YOUR_HF_USERNAME/suraksha-voice
   git push space main --force
   ```
   When asked, the username is your Hugging Face username and the password is the token.
4. Open the Space page and watch **Logs**. The first build takes a few minutes. When it says Running, open the direct address:
   `https://YOUR_HF_USERNAME-suraksha-voice.hf.space`
   Use this direct address as the live link. The microphone may be blocked inside the Hugging Face page frame.
5. Test it in Chrome: tick consent, try the demo message, then the assistant.

After any code change on GitHub, copy the new files into `space-copy`, commit, and `git push space main --force` again.

## Option B: Render (backup)

Create a **Web Service** from the GitHub repo, runtime **Docker**, free instance. Render sets `PORT`, and the Dockerfile uses it. Free instances sleep when idle and wake slowly, so check Render's current free-tier rules first.

## Option C: your own PC (emergency only)

Run the app locally, then use a Cloudflare quick tunnel (`cloudflared tunnel --url http://localhost:5173`) for a temporary public https address. It only works while your PC and the tunnel stay on.

## Keep it working until the deadline

- Open the live link once a day so the Space does not sleep.
- Do not put keys in the repo. The app needs none.
- Keep the GitHub repo public.

## Optional settings (environment variables on the host)

| Name | What it does |
|---|---|
| `SAFE_BROWSING_API_KEY` | Turns on the optional "Also ask Google Safe Browsing" button in the link checker. Free for non-commercial use. |
| `TTS_CACHE_DIR` | Where the live online voice caches audio. Defaults to the system temp folder. |

The app works with none of them set.

## Making sure a push reaches the live site (Render)

1. The Render service must be connected through the **Git provider** (GitHub), not a pasted public URL. Public-URL services are deployed by hand only.
2. After `git push`, open Render -> your service -> **Events**. A new deploy should appear within a minute, showing your commit.
3. Check the version the live site is running: open `/api/v1/version`. It must show the same number as `APP_VERSION` in `backend/app/main.py`.
4. The footer of the page also shows the version, and the page header has `<meta name="app-version">`.
5. If an old tab is still open, a "new version is ready, Refresh" banner appears by itself.
6. Optional: add `docs/verify-live.workflow.yml` to GitHub (instructions inside the file) to get a green tick or red cross after every push.
