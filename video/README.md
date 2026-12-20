# Suraksha Voice explainer

This folder contains a Remotion video generator for the Suraksha Voice product explainer. It uses editable React scenes and does not include a voice recording or invented product footage.

## Run the preview

```powershell
npm install
npm run dev
```

Open the Remotion Studio URL printed by the command and choose `SurakshaVoiceExplainer`.

## Export an MP4

```powershell
npx remotion render SurakshaVoiceExplainer out/suraksha-voice-explainer.mp4
```

The narration text is in [`voiceover-script.md`](./voiceover-script.md). Record it yourself or add a permitted TTS track in a later edit; the current generator is intentionally silent.
