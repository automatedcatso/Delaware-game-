# Delavere

Delavere is a browser narrative game built with Vite and Three.js.

## Local development

```powershell
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

## Production build

```powershell
npm test
npm run build
npm run preview
```

The deployable static output is written to `dist/`.

## Vercel deployment

Import the repository in Vercel. The included `vercel.json` uses:

- Build command: `npm run build`
- Output directory: `dist`
- Serverless API: `api/game.js`

Set `GEMINI_API_KEY` in Vercel Environment Variables to enable live Gemini conversations. Optional variables are:

- `GEMINI_MODEL` — defaults to `gemini-3.1-flash-lite`
- `GEMINI_TTS_MODEL` — defaults to `gemini-3.1-flash-tts-preview`
- `GAME_COOKIE_SECRET` — enables encrypted per-browser API keys

The game also works without a Gemini key using its local dialogue content. Never commit API keys or `.env.local`.
