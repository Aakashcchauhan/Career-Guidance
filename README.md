<div align="center">

# CareerGuide

**Map your career, one stop at a time.**

AI-generated learning roadmaps drawn as metro lines, study notes and videos at every station,
progress tracking, and interview practice with model answers.

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-149ECA?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-38BDF8?logo=tailwindcss&logoColor=white)
![Firebase Auth](https://img.shields.io/badge/Firebase-Auth-FFCA28?logo=firebase&logoColor=black)
![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?logo=google&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?logo=javascript&logoColor=black)

</div>

---

## Table of contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [Getting started](#getting-started)
5. [Environment variables](#environment-variables)
6. [Available scripts](#available-scripts)
7. [Workflows](#workflows)
   - [User journey](#1-user-journey)
   - [Roadmap generation](#2-roadmap-generation)
   - [Station notes and videos](#3-station-notes-and-videos)
   - [Progress tracking](#4-progress-tracking)
   - [Interview practice](#5-interview-practice)
   - [Authentication](#6-authentication)
   - [Development workflow](#7-development-workflow)
   - [Deployment workflow](#8-deployment-workflow)
8. [Architecture](#architecture)
9. [Project structure](#project-structure)
10. [Routes](#routes)
11. [API reference](#api-reference)
12. [Data and storage](#data-and-storage)
13. [Design system](#design-system)
14. [Troubleshooting](#troubleshooting)
15. [Known limitations](#known-limitations)
16. [Contributing](#contributing)

---

## Overview

CareerGuide helps learners decide **what to learn, in what order**, and then keeps them moving.
Pick one of 30 preset courses (or type any skill) and the app asks Gemini to plan a route of
6–10 modules. Each module is a **station** on a metro line, coloured by difficulty. Open a
station to get AI study notes, YouTube lectures suggested by Gemini and a topic checklist; mark it complete
and your progress, streak and activity map update on the dashboard. When you're ready, the
interview section generates realistic questions with model answers to rehearse against.

CareerGuide is a Next.js rebuild of the original Vite + React app (the old code was removed in
the commit `chore: remove legacy Vite app, move Next.js app to repo root` and is still in the git
history; its README is kept in [`docs/README-vite-legacy.md`](docs/README-vite-legacy.md)). All AI and third-party API calls
run on the server, so no secret key ships to the browser.

## Features

| Area | What you get |
|---|---|
| **Course index** | 30 preset routes across 5 coloured lines (languages, web and mobile, AI/ML, security, data and cloud), instant search, and "build a roadmap for anything you type". |
| **Roadmaps** | AI-planned modules with topics, duration, difficulty and prerequisites, rendered as a metro line with interchanges for modules you can take in any order. |
| **Station board** | Topic checklist, AI notes per module or per topic (markdown), YouTube lectures suggested by Gemini (each with why it's worth watching), and *Mark station complete*. |
| **Progress dashboard** | Stations done, topics studied, day streak, routes in progress, a 12-week activity grid, per-route segmented progress bars and collectible tickets. |
| **Interview prep** | 6 categories. Generate questions by topic and difficulty, try first, then reveal the model answer and likely follow-ups. Mark as practised; the bank is saved on the device. |
| **Model choice** | Pick any Gemini model your key supports, or Auto, which falls back to another model when one is busy. The choice is remembered on the device. |
| **Accounts** | Firebase email/password and Google sign-in, redirect back to the page you came from. |
| **Theme** | Light and dark mode, no flash on load, respects the system preference. |
| **Compatibility** | Progress saved by the old site carries over; old URLs (`/Dashboard`, `/CourseRoadmap/...`, `/auth/login`) redirect to the new ones. |

## Tech stack

| Layer | Choice |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) App Router, Cache Components and Partial Prefetching enabled |
| UI | React 19, JavaScript (no TypeScript), Tailwind CSS v4 with CSS-variable design tokens |
| Fonts | Fraunces (display), IBM Plex Sans (UI), IBM Plex Mono (labels) via `next/font` |
| Icons | `lucide-react` for UI, `react-icons/si` for brand logos |
| AI | Google Gemini through `@google/genai` (server only, JSON-schema responses) |
| Video | Gemini suggestions, checked against YouTube's public oEmbed endpoint (no YouTube API key) |
| Auth | Firebase Authentication (email/password and Google) |
| Markdown | `react-markdown` + `remark-gfm` |
| Persistence | Browser `localStorage` (progress, saved routes, question bank) |

## Getting started

### Prerequisites

- **Node.js 20.9+** and npm
- A **Gemini API key** — [Google AI Studio](https://aistudio.google.com/apikey)
- A **Firebase project** with Email/Password and Google sign-in enabled

### Install and run

```bash
git clone https://github.com/Aakashcchauhan/Career-Guidance.git
cd Career-Guidance

npm install
cp .env.example .env.local      # then fill in the keys (see below)

npm run dev                     # http://localhost:3000
```

### Production build

```bash
npm run build
npm start
```

## Environment variables

Create `.env.local` from `.env.example`. `.env*` files are git-ignored (except the example).

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `GEMINI_API_KEY` | Server | Yes | Roadmaps, station notes, interview questions and video suggestions |
| `GEMINI_MODEL` | Server | No | Model tried first when the learner picks **Auto**; then `gemini-2.5-flash-lite`, `gemini-flash-lite-latest`, `gemini-3-flash-preview` |
| `GEMINI_SEARCH_MODEL` | Server | No | Model used with Google Search for video suggestions; defaults to `gemini-2.5-flash-lite` |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Browser | Yes | Firebase web API key (public by design; protect data with Firebase rules) |

The rest of the Firebase web config lives in `src/lib/firebase.js`.

## Available scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with Turbopack on port 3000 |
| `npm run build` | Production build; also validates Cache Components rules |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint with the Next.js config |

---

## Workflows

### 1. User journey

```mermaid
flowchart LR
    A([Home<br/>course index]) -->|pick a course| C[Roadmap<br/>metro line]
    A -->|type any skill| B[Build roadmap]
    B --> C
    C -->|open a station| D[Station board]
    D --> E[AI notes]
    D --> F[YouTube videos]
    D -->|tick topics| G[Topic viewed]
    D -->|signed in| H[Mark station complete]
    G --> I[(Progress)]
    H --> I
    I --> J([Dashboard<br/>stats, streak, tickets])
    J -->|ready to interview| K([Interview prep])
    K --> L[Generate questions]
    L --> M[Answer, reveal model answer]
    M --> N[Mark as practised]
```

### 2. Roadmap generation

The first visit to `/roadmap/<slug>` with no saved route triggers generation. The result is
cached in `localStorage`, so later visits are instant. *Redraw this route* regenerates it.

```mermaid
sequenceDiagram
    autonumber
    participant U as Browser
    participant P as RoadmapView
    participant S as localStorage
    participant R as POST /api/roadmap
    participant G as Gemini

    U->>P: open /roadmap/python
    P->>S: read roadmapCourses["python"]
    alt route already saved
        S-->>P: modules
    else no route yet
        P->>R: { course: "Python" }
        R->>G: prompt + JSON schema
        G-->>R: { title, description, modules[] }
        R->>R: validate and normalise (ids, prerequisites, 16-module cap)
        R-->>P: roadmap JSON
        P->>S: save roadmapCourses["python"]
    end
    P-->>U: render metro line, select first unfinished station
```

**How the line is drawn:** modules are grouped into levels by their prerequisites
(`buildLevels` in `src/components/roadmap/TransitLine.js`). A level with more than one module is shown as an
*interchange — take in any order*. Each station's colour comes from its difficulty:
green (Beginner), amber (Intermediate), blue (Advanced).

### 3. Station notes and videos

```mermaid
flowchart TD
    S[Select station or topic] --> K{In session cache?}
    K -->|yes| R[Render instantly]
    K -->|no| N[POST /api/notes<br/>course, module, topic?]
    N --> G[Gemini writes markdown notes]
    G --> R
    S --> V{Videos tab opened?}
    V -->|yes| Y[GET /api/videos?q=course + topic]
    Y --> GS[Gemini + Google Search<br/>5 lectures: title, channel, why]
    GS --> OE{Link real?<br/>YouTube oEmbed}
    OE -->|yes| P[Thumbnail, plays in a modal]
    OE -->|no| SR[Opens a YouTube search<br/>for that title + channel]
```

Notes and video results are cached in memory for the session, so switching back and forth
doesn't spend API quota.

### 4. Progress tracking

Tracking only happens when signed in. Everything is stored per user in
`localStorage["progress_<email>"]`.

| User action | Recorded as |
|---|---|
| Open a station | `modulesViewed[module_<id>]` (+ view count, timestamps) and today's `dailyActivity` |
| Open a topic | `topicsViewed[<moduleId>_<Topic_Name>]`, the module's `topics[]`, today's `dailyActivity` |
| Mark station complete / undo | `completedModules[module_<id>]` added or removed |

The dashboard derives everything else:

- **Percent complete** = completed stations ÷ total stations in the saved route
- **Day streak** = consecutive days with activity, counting back from today (today not started yet doesn't break it)
- **Activity grid** = modules + topics per day over the last 84 days, across all routes
- **Tickets** = 8 milestones (first stop, 5 topics, first station done, 3- and 7-day streaks, 3 routes, 20 topics, a finished route)

### 5. Interview practice

```mermaid
flowchart LR
    A[Choose category] --> B[Filter by topic and difficulty]
    B --> C{Signed in?}
    C -->|no| D[Read saved questions only]
    C -->|yes| E[Generate 3 questions]
    E --> F[POST /api/questions<br/>avoid = existing titles]
    F --> G[(Question bank<br/>localStorage)]
    G --> H[Read the question]
    H --> I[Try it yourself]
    I --> J[Show model answer<br/>and follow-ups]
    J --> K[Mark as practised]
```

Existing titles are sent as `avoid`, so new batches don't repeat questions already in the bank.

### 6. Authentication

```mermaid
sequenceDiagram
    participant U as User
    participant F as AuthForm
    participant FB as Firebase Auth
    participant A as AuthProvider

    U->>F: email + password, or Google
    F->>F: inline validation
    F->>FB: signIn / signUp / signInWithPopup
    FB-->>A: onAuthStateChanged(user)
    A-->>U: header, dashboard and tracking unlock
    F->>U: redirect to ?next= (same-site paths only), default /dashboard
```

Firebase is the single source of truth for who is signed in. Error codes are mapped to short,
readable messages (`authErrorMessage` in `src/lib/firebase.js`).

### 7. Development workflow

```mermaid
flowchart LR
    A[Pull latest main] --> B[Create a branch<br/>feat/..., fix/...]
    B --> C[npm run dev]
    C --> D[Change code]
    D --> E[npm run lint]
    E --> F[npm run build]
    F --> G[Commit and push]
    G --> H[Open a pull request]
    H --> I[Vercel preview deploy]
    I --> J[Review and merge]
    J --> K[Production deploy]
```

```bash
git checkout main && git pull
git checkout -b feat/short-description

npm run dev          # work locally
npm run lint         # must pass
npm run build        # must pass — catches Cache Components errors that dev mode allows

git add -A
git commit -m "feat: short description"
git push -u origin feat/short-description
```

**Conventions**

- Branches: `feat/…`, `fix/…`, `chore/…`, `docs/…`
- Commits: [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`)
- Pages that read the URL (`useParams`, `useSearchParams`) or the current time must sit inside `<Suspense>` — Cache Components fails the build otherwise
- Anything that calls a paid or keyed API goes in `src/app/api/*`, never in a client component
- Colours come from tokens in `src/app/globals.css`; don't hard-code hex values in components (brand logo colours in `CourseIcon.js` are the one exception)

### 8. Deployment workflow

The app is built for [Vercel](https://vercel.com).

1. Import the GitHub repository in Vercel. Leave **Root Directory** empty. `vercel.json`
   pins the framework to Next.js, so an old *Vite* preset on the project can't break the build.
2. Add the variables from [Environment variables](#environment-variables) for Production and Preview.
3. In Firebase → Authentication → Settings → **Authorized domains**, add your Vercel domain(s).
4. Deploy. Every pull request gets a preview URL; pushing to the production branch (`master`)
   deploys production.

Work happens on a single branch, `master` (GitHub's default), which is also Vercel's production branch.

---

## Architecture

```mermaid
flowchart TB
    subgraph Browser
        UI[React client components]
        LS[(localStorage<br/>progress, routes, questions, theme)]
        UI <--> LS
    end

    subgraph server["Next.js server"]
        PX[src/proxy.js<br/>old-URL redirects]
        PG[Pages and layouts<br/>static shell + streamed parts]
        API[Route handlers<br/>/api/roadmap · /api/notes<br/>/api/questions · /api/videos]
    end

    UI -->|fetch| API
    API -->|GEMINI_API_KEY| GEM[Google Gemini]
    API -->|oEmbed, no key| YT[YouTube]
    UI -->|Firebase SDK| FB[Firebase Auth]
    PX --> PG
```

Key decisions:

- **Server-side AI.** Keys stay on the server, responses are validated against a JSON schema and
  normalised before reaching the UI, and errors come back as short, user-facing messages.
- **Local-first data.** Progress and saved content live in `localStorage` behind a tiny
  `useSyncExternalStore` store (`src/lib/store.js`), so the UI updates instantly and stays in
  sync across tabs. The trade-off: data is per browser (see [Known limitations](#known-limitations)).
- **Prerendered shells.** With Cache Components, every page ships a static HTML shell; anything
  that depends on the URL, the user or the clock renders on the client after mount.

## Project structure

```text
Career-Guidance/
├── docs/
│   ├── DESIGN.md                      # design system: palette, type, components
│   ├── PAGES.md                       # reference of every page on the original site
│   └── README-vite-legacy.md          # README of the old Vite app
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── notes/route.js         # POST — AI study notes (markdown)
│   │   │   ├── questions/route.js     # POST — AI interview questions
│   │   │   ├── roadmap/route.js       # POST — AI roadmap (JSON schema)
│   │   │   └── videos/route.js        # GET  — YouTube search
│   │   ├── dashboard/page.js
│   │   ├── interview/
│   │   │   ├── [category]/page.js     # statically generated for all 6 categories
│   │   │   └── page.js
│   │   ├── login/page.js
│   │   ├── roadmap/
│   │   │   ├── [slug]/page.js
│   │   │   └── page.js
│   │   ├── signup/page.js
│   │   ├── globals.css                # design tokens, light and dark
│   │   ├── layout.js                  # fonts, theme script, providers, shell
│   │   ├── not-found.js
│   │   └── page.js                    # home: hero map + course index
│   ├── components/
│   │   ├── auth/                      # AuthForm, AuthLayout
│   │   ├── dashboard/                 # Dashboard
│   │   ├── home/                      # HeroMap, HomeIndex
│   │   ├── interview/                 # InterviewIndex, QuestionsView
│   │   ├── providers/                 # AuthProvider
│   │   ├── roadmap/                   # RoadmapIndex, RoadmapView, StationBoard, TransitLine
│   │   ├── shell/                     # TopBar, Footer, Logo
│   │   └── ui/                        # primitives, CourseIcon, Markdown
│   ├── lib/
│   │   ├── server/gemini.js           # Gemini client, error mapping (server-only)
│   │   ├── catalog.js                 # 30 preset courses, slug helpers
│   │   ├── firebase.js                # Firebase init + error messages
│   │   ├── interview.js               # 6 interview categories
│   │   ├── progress.js                # progress model, stats, streaks
│   │   ├── store.js                   # localStorage store + hooks
│   │   ├── text.js                    # model-output cleanup
│   │   └── theme.js                   # theme hook + no-flash script
│   └── proxy.js                       # redirects from the old Vite URLs
├── .env.example
├── next.config.mjs
└── package.json
```

## Routes

| Route | Rendering | Auth | Description |
|---|---|---|---|
| `/` | Static | — | Hero, how-it-works, searchable course index |
| `/roadmap` | Static | — | Build a route for any skill; saved routes on this device |
| `/roadmap/[slug]` | Partial prerender | Optional | Metro-line roadmap and station board |
| `/dashboard` | Static shell | Required for data | Progress overview |
| `/interview` | Static | — | Interview categories |
| `/interview/[category]` | Static (6 paths) | Required to generate | Question bank and practice |
| `/login`, `/signup` | Static | — | Accepts `?next=/path` |

Legacy redirects (308, in `src/proxy.js`): `/Dashboard`, `/Interview`, `/CourseRoadmap[/<course>]`,
`/interview-questions`, `/auth/login`, `/auth/signup`, `/AuthError`.

## API reference

All endpoints return JSON. Errors are `{ "error": "<message>" }` with status `400` (bad input),
`429` (AI busy), `502` (upstream failed) or `503` (key not configured).

### `POST /api/roadmap`

```jsonc
// request
{ "course": "Machine learning" }          // 1–80 chars

// response
{
  "title": "Machine Learning Engineer Roadmap",
  "description": "One sentence on the outcome.",
  "modules": [
    {
      "id": 1,
      "title": "Python for Data",
      "description": "…",
      "topics": ["NumPy", "Pandas", "…"],  // ≤ 10
      "duration": "2 weeks",
      "difficulty": "Beginner",             // Beginner | Intermediate | Advanced
      "prerequisites": []                   // ids of earlier modules
    }
  ]                                          // ≤ 16 modules
}
```

### `POST /api/notes`

```jsonc
// request
{
  "course": "Python",
  "module": { "title": "…", "topics": ["…"], "difficulty": "Beginner", "duration": "2 weeks" },
  "topic": "List comprehensions"           // optional — omit for a module briefing
}

// response
{ "markdown": "## What it is\n…" }
```

### `POST /api/questions`

```jsonc
// request
{
  "category": "dsa-cpp",                    // frontend | backend | dsa-cpp | system-design | behavioral | languages
  "topic": "Linked lists",                  // optional, must be one of the category's topics
  "difficulty": "medium",                   // optional: easy | medium | hard
  "count": 3,                               // 1–5
  "avoid": ["Reverse a linked list"]        // optional, titles not to repeat
}

// response
{
  "questions": [
    {
      "title": "…",
      "question": "markdown",
      "difficulty": "medium",
      "timeEstimate": "20 min",
      "answer": "markdown with code blocks",
      "followUps": ["…"],
      "topic": "Linked lists"
    }
  ]
}
```

### `GET /api/models`

Lists the Gemini text models the server's key can use (cached for an hour); feeds the
**Model** picker. Every AI endpoint accepts an optional `model` (`"auto"` by default): Auto
tries several models with a 20-second limit each, a specific model gets one 50-second try.

```jsonc
{ "models": [ { "id": "gemini-2.5-flash-lite", "label": "Gemini 2.5 Flash-Lite" } ] }
```

### `GET /api/videos?q=<query>&model=<id|auto>`

```jsonc
{
  "videos": [
    // verified by YouTube oEmbed — plays in the page
    { "id": "dQw4w9WgXcQ", "title": "…", "channel": "…", "why": "…", "thumbnail": "https://i.ytimg.com/…", "verified": true },
    // couldn't be verified — opens a YouTube search for it
    { "id": null, "title": "…", "channel": "…", "why": "…", "searchUrl": "https://www.youtube.com/results?search_query=…", "verified": false }
  ]                                          // up to 6, cached on the server for 6 hours
}
```

## Data and storage

| `localStorage` key | Shape | Written by |
|---|---|---|
| `progress_<email>` | `{ [courseKey]: { modulesViewed, topicsViewed, completedModules, dailyActivity, startedDate, lastActiveDate } }` | Roadmap page (signed in) |
| `roadmapCourses` | `{ [courseKey]: { title, description, modules[], slug, createdAt } }` | Roadmap generation |
| `interview_<category>` | `Question[]` with `id`, `createdAt`, `practised` | Interview page |
| `theme` | `"light"` \| `"dark"` | Theme toggle |

`courseKey` is the course name in lower case without spaces (e.g. `fullstackwebdevelopment`),
matching the original app so existing progress still lines up.

## Design system

The visual language is a **transit map**: every category is a coloured line, every module a
station. Full details are in [`docs/DESIGN.md`](docs/DESIGN.md); a reference of the
original site's pages is in [`docs/PAGES.md`](docs/PAGES.md).

| Token | Light | Dark | Use |
|---|---|---|---|
| `paper` | `#F7F5F0` | `#0D0F13` | Page background |
| `card` | `#FFFFFF` | `#161920` | Cards and panels |
| `ink` | `#15161A` | `#F1EFE9` | Primary text |
| `signal` | `#E5531A` | `#FF6A35` | Primary action, active state |
| `night` | `#12151B` | `#151920` | Home hero panel |
| Lines | amber `#E89412` · blue `#2F6FDE` · plum `#C23F8F` · red `#E5484D` · teal `#0F9C8F` · green `#22995E` | brighter variants | Categories, difficulty, status |

Principles: one accent per screen, colour always carries meaning, solid fills instead of
gradients, soft shadows for depth, Fraunces for headlines and Plex Mono for metadata.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Roadmap shows *"The AI service didn't respond"* and the server log has `404 … not found for API version` | `GEMINI_MODEL` isn't available to your key | Use a model your key lists for `generateContent`, or remove the variable to use `gemini-flash-latest` |
| *"The AI service isn't configured"* | `GEMINI_API_KEY` missing | Add it to `.env.local` and restart `npm run dev` |
| Video suggestions all open a YouTube search instead of playing in the page | Gemini's links couldn't be verified (models sometimes invent video IDs) | Expected on free keys; give `GEMINI_SEARCH_MODEL` a model with Google Search quota for more direct links |
| Google sign-in popup closes with an error on a deployed site | Domain not authorised in Firebase | Add the domain under Authentication → Settings → Authorized domains |
| Build fails with *"encountered URL data … outside of Suspense"* | A client component reads `useParams`/`useSearchParams` without a boundary | Wrap it in `<Suspense>` (see `src/app/roadmap/[slug]/page.js`) |
| A page keeps redirecting in your browser after editing redirects | Browsers cache 308 redirects | Hard-reload or open in a private window |

## Known limitations

- **Data is per browser.** Progress, saved routes and the question bank live in `localStorage`;
  they don't follow a user to another device. Moving them to Firestore is the natural next step.
- **AI content can be wrong.** Roadmaps, notes and answers are generated; the footer says so.
- **No rate limiting** on the API routes yet. Add one (or require sign-in on the server) before
  heavy public traffic.
- **Unknown interview category URLs** render the 404 page but return HTTP 200, because the
  page streams.

## Contributing

1. Follow the [development workflow](#7-development-workflow).
2. Keep `npm run lint` and `npm run build` green.
3. Describe what changed and how you checked it in the pull request, with screenshots for UI
   changes (light and dark).
