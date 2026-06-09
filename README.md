# Intervue AI — AI Mock Interviewer POC

Production-style AI Mock Interviewer built for portfolio demos, hackathons, and startup validation. Voice-native interviews with live transcription, multi-provider LLM routing (Grok/Groq/Hugging Face), real-time scoring, and a premium dark glassmorphism UI.

## Features

- **Landing page** — Hero, features, interview types, AI capabilities, CTA
- **Dashboard** — Past interviews, analytics cards, quick-start launcher
- **Interview modes** — HR, DSA, System Design, Resume-based (modular prompts + evaluation)
- **Live voice flow** — STT (Web Speech API) → LLM (Hugging Face) → TTS (browser synthesis)
- **Real-time UX** — Transcript, AI avatar, waveform, timer, confidence meter, progress
- **Analytics** — Filler word tracking, radar chart, evaluation dimensions
- **Bonus** — Monaco editor (DSA), resume context panel, adaptive difficulty, FAANG strict mode

## Tech Stack

| Layer | Tools |
|-------|--------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS 4 |
| UI | shadcn-style primitives, Framer Motion, Recharts |
| State | Zustand |
| AI | Hugging Face Inference API, `@xenova/transformers` (Whisper extension) |
| Voice | Web Speech API, Speech Synthesis, MediaRecorder-ready architecture |

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Best experience:** Chrome or Edge (Web Speech API).

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `HUGGINGFACE_API_TOKEN` | No | Enables Hugging Face model fallback routing |
| `XAI_API_KEY` | No | Enables Grok inference (`api.x.ai`) |
| `GROK_MODEL` | No | Optional Grok model override (default: `grok-2-latest`) |
| `GROQ_API_KEY` | No | Enables Groq inference (`api.groq.com`) |
| `GROQ_MODEL` | No | Optional Groq model override (default: `llama-3.1-8b-instant`) |
| `NEXT_PUBLIC_APP_NAME` | No | App display name (default: Intervue AI) |
| `NEXT_PUBLIC_APP_URL` | No | Canonical URL for SEB config files (production) |
| `SEB_REQUIRED` | No | When `true`, blocks `/api/interview` without valid SEB headers |
| `NEXT_PUBLIC_SEB_REQUIRED` | No | Shows SEB gate UI and dashboard download panel |

Without provider keys, the app uses curated demo fallbacks so interviews still run end-to-end.

## Safe Exam Browser (SEB)

For proctored interviews, enable SEB in `.env.local`:

```bash
SEB_REQUIRED=true
NEXT_PUBLIC_SEB_REQUIRED=true
NEXT_PUBLIC_APP_URL=https://your-deployed-app.example
```

1. Install [Safe Exam Browser 3.4+ for macOS](https://safeexambrowser.org/download_en.html).
2. From the dashboard or interview gate, download a **fresh** `.seb` config (`/api/seb/config?type=hr`).
3. Open the config in SEB to launch the locked interview URL.

Configs use the modern **WKWebView** engine on Mac (required since Apple deprecated the classic WebView). If you see a "classic WebView" warning, delete old `.seb` files and download a new config.

The app validates sessions via the **SEB JavaScript API** (config key hash forwarded from the browser). Config metadata is available at `/api/seb/config?type=hr&format=json`.

## Project Structure

```text
src/
  app/              # Routes: landing, dashboard, interview, API
  components/     # UI + interview widgets
  hooks/            # useSpeechInterview orchestration
  services/         # STT, TTS, LLM, evaluation, prompts
  store/            # Zustand interview state
  types/            # Shared TypeScript types
  utils/            # Confidence + filler word helpers
  lib/              # Mock data, utilities
```

## Voice Flow

```text
Candidate Voice → Web Speech STT → /api/interview (HF LLM) → Speech Synthesis TTS
```

Optional local path: `src/services/transformers-whisper.ts` (Xenova Whisper, lazy-loaded).

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Shift + Space` | Start / end interview |
| `Esc` | Stop interview |

## Deploy

### Vercel

1. Push to GitHub
2. Import in Vercel
3. Set `HUGGINGFACE_API_TOKEN` in project settings

### Hugging Face Spaces

Use a Node.js Space with `npm run build && npm start`, or Docker with port `3000`.

## Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Production server
npm run lint     # ESLint
```

## License

MIT — free and open-source stack only.
