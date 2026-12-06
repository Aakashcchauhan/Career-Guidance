# CareerGuide — web app

This folder is the Next.js app. Full documentation — setup, environment variables, workflows,
architecture, API reference and troubleshooting — is in the
[repository README](../README.md).

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in GEMINI_API_KEY, YOUTUBE_API_KEY, NEXT_PUBLIC_FIREBASE_API_KEY
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production build (validates Cache Components rules) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
