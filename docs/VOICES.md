# Natural Hindi and Telugu voices

A web page can only use voices installed on the device. Many PCs have no Hindi or Telugu voice, so the app can play
**pre-recorded natural clips** instead. Every sentence the app can speak is listed in `frontend/audio-sentences.json`
(about 300 per language) and recorded once.

## Record the voices (once, on your own computer, with internet)
```
cd backend
.venv\Scripts\activate
pip install edge-tts
cd ..
python scripts\generate_audio.py
```
This takes about 10 to 20 minutes and creates `frontend/public/audio/` (about 20 MB of MP3 files plus `manifest.json`).
Run `python scripts\generate_audio.py --lang hi --limit 5` first for a quick test, and `--dry-run` to see the plan without internet.

Then commit and push. Render redeploys and the live site plays the recorded voices.
```
git add frontend/public/audio frontend/audio-sentences.json
git commit -m "Add recorded natural voices"
git push
```

## After you change any spoken text
```
cd frontend
npm run audio:list
cd ..
python scripts\generate_audio.py
```
`npm test` fails if a spoken sentence is missing from the list, so a missing recording is caught early.

## Live online voice (no recording step needed)
If a sentence has no recorded clip, the app asks the server for it (`/api/v1/tts`, using `edge-tts`). Only sentences from the fixed list in
`backend/app/data/audio-sentences.json` can be spoken, so it cannot be used as a general text-to-speech service. Answers are cached on the server.
If the voice service is blocked or down, the app tries twice, then falls back to the browser voice and, if there is none, shows text and says so.
The "Test voice" button in the conversation panel says which kind of voice actually played.

## How it behaves
For each sentence the app plays the recorded clip if it exists, otherwise the live online voice, otherwise the best installed browser voice, otherwise it shows the
text and says no voice is available. Nothing is sent anywhere when playing.

## Voice source and terms
The recorder uses Microsoft Edge's free online reading voices through the open-source `edge-tts` tool (voices such as
hi-IN-SwaraNeural and te-IN-ShrutiNeural). That service is unofficial, so check its current terms before commercial use.
For a product, record with a licensed text-to-speech service or a voice actor.
