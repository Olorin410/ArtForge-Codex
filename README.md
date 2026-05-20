# ArtForge

Your personal forge for becoming a better artist.

ArtForge is a dark-first personal art training dashboard for starting, completing, and reviewing drawing sessions with less decision fatigue.

## Run Locally

```powershell
npm.cmd install
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
```

Open `http://127.0.0.1:3000`.

## AI Providers

ArtForge works without API keys by using a local fallback generator. To enable server-side AI generation, set environment variables:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...
GEMINI_API_KEY=...
```

Supported `AI_PROVIDER` values are `openai`, `anthropic`, `gemini`, and `local`. If `AI_PROVIDER` is not set, the server auto-detects based on available keys.

API keys are read only on the server and are never stored in localStorage.

## Checks

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```
