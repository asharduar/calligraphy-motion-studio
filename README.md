# Calligraphy Motion Studio — Phase 1

A mobile-first React + Vite calligraphy motion editor for Arabic, Bangla and English.

## Included
- Responsive dark editor UI
- Live 9:16 canvas preview
- Text, language direction, alignment, font family and size controls
- Custom font upload (TTF/OTF/WOFF)
- Background color and image upload
- Style presets, text color, glow and shadow
- Fade, slide, static and approximate handwriting reveal
- Voice-to-text input for Bangla, English and Arabic (browser SpeechRecognition support required)
- Smart keyword-based emoji insertion for common words in Bangla, English and Arabic
- Manual emoji picker
- Scene list and add-scene workflow
- Browser-based WebM video export using Canvas Capture + MediaRecorder
- AI prompt interface that creates a text draft (actual AI integration is Phase 3)

## Requirements
- Node.js 18 or newer
- Latest Chrome recommended for WebM export

## Run locally
```bash
npm install
npm run dev
```
Open the local URL shown by Vite.

## Build
```bash
npm run build
npm run preview
```

## Important Phase 1 limitations
- Export is WebM, not MP4. MP4 conversion/server rendering is planned for a later phase.
- 4K export, true Arabic/Bangla stroke-order handwriting, audio mixing, project cloud save and real AI generation are not included yet.
- Canvas text rendering depends on fonts available in the browser. Upload a font for additional styles.
- Scene management is a basic editor foundation; per-scene independent styling and timeline tracks are planned for Phase 2.

## Deploy
Build with `npm run build` and deploy the generated `dist/` folder to a static hosting provider. For GitHub, upload the project source (all files and folders), then connect the repository to a Vite-compatible host.
