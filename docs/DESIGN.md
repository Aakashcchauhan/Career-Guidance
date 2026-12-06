# CareerGuide — Design system

> **v2 (2026-12-06):** v1 felt too plain. v2 keeps the metro-map concept but adds colour and
> depth: every category is its own coloured "line" (amber, blue, plum, red, teal, green),
> course icons use real brand colours, cards have soft shadows and lift on hover, and the
> home page opens with a dark hero holding a multi-colour transit map. Tokens live in
> `web/src/app/globals.css`; the v1 hex tables below are kept for history.
>
> | Line | Light | Dark | Used for |
> |---|---|---|---|
> | amber | `#E89412` | `#FFB340` | Core languages, DSA, intermediate |
> | blue | `#2F6FDE` | `#6B9BFF` | Web and mobile, frontend, advanced |
> | plum | `#C23F8F` | `#EC6CBA` | AI and ML, behavioral |
> | red | `#E5484D` | `#FF6369` | Security, language-specific |
> | teal | `#0F9C8F` | `#2FC7B8` | Data and cloud, system design |
> | green | `#22995E` | `#3EC383` | Backend, beginner, "done" |
>
> Light bg `#F7F5F0` / card `#FFFFFF`; dark bg `#0D0F13` / card `#161920`; hero panel `#12151B`;
> accent (signal) `#E5531A` / `#FF6A35`.

## v1 (superseded)

Concept: **"Field notebook + transit map."**
A career path is a journey with stops. The UI reads like a well-made printed guide
(warm paper, ink, ruled lines, editorial type), and the roadmap is drawn like a metro
line map — stations, lines, interchanges. No gradients, no glass, no glow.

## What we will NOT use (the "AI-template" look)
- Indigo→purple gradients, gradient text, gradient buttons
- Glassmorphism / backdrop-blur cards, neon glows, blurred colour blobs
- `hover:scale-105` on every card, bouncing icons
- Emoji in headings and labels (👋 🔥 🚀), sparkle ✨ icons
- Inter-everywhere + rounded-2xl + shadow-lg on every box
- Centered hero with "Explore X" in giant gradient letters
- Fake counters ("300+ questions") that aren't real

## Colour palette

### Light ("paper")
| Token | Hex | Use |
|---|---|---|
| `paper` | `#F5F1E8` | Page background (warm off-white) |
| `card` | `#FFFDF8` | Cards, panels |
| `sunken` | `#ECE6D8` | Inputs, code blocks, table stripes |
| `rule` | `#DDD5C4` | 1px borders, dividers, ruled lines |
| `ink` | `#1C1B17` | Main text, primary button |
| `ink-2` | `#55524A` | Secondary text |
| `ink-3` | `#8A867B` | Metadata, placeholders |
| `signal` | `#D4471B` | **The one accent** — primary CTA, active nav, selected station, focus ring |
| `signal-soft` | `#F7DDD1` | Accent tint background |

### Dark ("night shift")
| Token | Hex |
|---|---|
| `paper` | `#141412` |
| `card` | `#1C1B18` |
| `sunken` | `#24231F` |
| `rule` | `#33312B` |
| `ink` | `#EEE9DD` |
| `ink-2` | `#ABA698` |
| `ink-3` | `#7A766B` |
| `signal` | `#FF6A3D` |
| `signal-soft` | `#3A2118` |

### Line colours (difficulty = metro lines, also used for status)
| Level | Light | Dark |
|---|---|---|
| Beginner — "Green line" | `#2E7D5B` | `#4FB389` |
| Intermediate — "Ochre line" | `#B7791F` | `#E0A43F` |
| Advanced — "Navy line" | `#2B4C9B` | `#7C9BE8` |
| Error | `#B42318` | `#F97066` |

Rule: one accent (`signal`) per screen for action; line colours only carry meaning
(difficulty / easy-medium-hard), never decoration.

## Typography (Google Fonts via `next/font`)
| Role | Font | Notes |
|---|---|---|
| Display / page titles | **Fraunces** (variable serif, opsz) | 600, tight tracking, sizes 36–56px |
| UI + body | **IBM Plex Sans** | 400 / 500 / 600, 15–16px body |
| Labels, metadata, code, numbers | **IBM Plex Mono** | 12–13px, uppercase small labels like `MODULE 03 · 2 WEEKS` |

## Shape, spacing, depth
- Radius: 6px controls, 10px cards (no pill-shaped everything)
- Borders over shadows: `1px solid rule`. Only floating things (menu, modal) get a soft shadow.
- 8px spacing grid, max content width 1200px, 12-col grid.
- Motion: 150–200ms ease-out, colour/position only. Respects `prefers-reduced-motion`.
- Icons: **lucide-react only**, 1.5 stroke. Brand logos (JS, Python…) via `react-icons/si`, drawn in one ink colour, not rainbow tiles.

## Signature components
1. **Top bar** (no hidden hamburger sidebar on desktop): logo wordmark, nav tabs with an
   underline in `signal`, theme toggle, account menu. Mobile: bottom sheet menu.
2. **Course index (Home)**: reads like a book's contents page — numbered sections
   (`01 Core languages`), each course a ruled row/tile with mono metadata and a search +
   "type any topic" command box on top.
3. **Transit roadmap**: vertical metro line; each module is a station (circle) coloured
   by its line; prerequisites shown as interchanges. Click a station → side panel
   ("station board") with topics as a checklist (finally wires up *Mark complete*),
   AI notes (proper markdown), and videos as a compact list.
4. **Dashboard**: big serif numbers with mono labels, a real 12-week activity grid,
   per-course segmented progress bar (one segment per module), achievements as stamped
   "tickets" (locked ones visible but greyed so there's a goal).
5. **Interview**: categories as index cards with a coloured tab edge; question list as
   ruled accordion rows, difficulty as a small line-coloured tag, solution in a code
   block with copy button.
6. **Auth**: split screen — left a typographic panel (quote / mini transit map), right the
   form; inline errors instead of `alert()`.

## Tech decisions for the rebuild
- Next.js (App Router) + JavaScript + Tailwind CSS v4 (tokens above as CSS variables + `@theme`).
- Routes: `/`, `/roadmap/[course]`, `/dashboard`, `/interview`, `/interview/[category]`,
  `/login`, `/signup` (category in the URL → refresh works, deep links work).
- AI moves server-side: `app/api/*` route handlers call Gemini with `@google/genai`;
  key never reaches the browser (fixes the live CORS failure).
- YouTube search also via an API route.
- Auth: Firebase `onAuthStateChanged` as source of truth; protected pages redirect to
  `/login?next=…` and come back after login.
- Progress stays in `localStorage` (same data shape) so existing users don't lose data.
