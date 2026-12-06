# CareerGuide — Page Reference (current site)

Reference for the Next.js rebuild. Written from the source in `src/` and from the live
site https://career-guidance-opal.vercel.app/ (checked 2026-12-06). Read this instead of
re-opening the site.

---

## 0. Global shell (every page)

| Item | Details |
|---|---|
| Source | `src/components/Home/layout.jsx`, `header.jsx`, `Sidebar.jsx`, `src/components/Footer.jsx` |
| Header (fixed, 64px) | Hamburger (toggles sidebar) · logo "CareerGuide" (stacked-layers SVG, blue) · theme toggle (sun/moon) · **logged out:** Login + Sign Up buttons · **logged in:** avatar circle + email, dropdown with Profile, Settings (both do nothing), Logout |
| Sidebar | Hidden by default, 256px, slides in and pushes content (`ml-64`). Items: Hot Topics `/`, Courses Roadmap `/CourseRoadmap`, Progress Dashboard `/Dashboard`, Interview Question `/Interview`. Blue round chevron tab stuck on its edge. No active-state highlight except hover. |
| Footer | "© 2025 OwnWay - Career Hub | All Rights Reserved" / "Helping candidates ace technical interviews since 2023". Light mode uses `bg-amber-50` + white text, so the text is invisible-ish; live build shows a dark navy footer. Brand name mismatch: header says CareerGuide, footer says OwnWay. |
| Theme | `ThemeContext` — `light`/`dark` stored in cookie `theme` (365 days), class set on `<html>`. Many components ignore it (auth cards, interview cards stay white). |
| Auth state | `AuthContext` — just reads `userEmail` + `authToken` from `localStorage`. Not tied to Firebase `onAuthStateChanged`. |
| Providers | `FirebaseProvider` → `AuthProvider` → `ThemeProvider` → `ProgressProvider` → Router |

### Known global problems
- Deep links 404 on Vercel (`/Dashboard`, `/Interview`, `/CourseRoadmap` opened directly → Vercel 404). No SPA rewrite. Only in-app navigation works.
- AI calls are made **from the browser**. Live build calls `api.openai.com` → blocked by CORS → "Failed to fetch". Local code calls Gemini `v1beta2 …:generateText` with an OpenAI-style `messages` body and `Bearer` key — that format is wrong too. API key would be exposed in the bundle either way.
- `server/genai.js` (Express) exists but nothing calls it.
- Sidebar overlaps/clips text on narrow screens; no mobile layout.
- `/AuthError` sits outside the layout → no header, user is stuck except "Go to Login".
- Auth card is vertically centered in `h-screen` under a fixed header → top of card (title) is cut off.
- Mixed icon sets (lucide + react-icons fa/si/gi), emoji in UI text.

---

## 1. Home — "Explore Hot Topics"

| | |
|---|---|
| Route | `/` |
| Source | `src/pages/Home.jsx` |
| Auth | Public |
| Purpose | Catalog of preset courses. Clicking one opens its AI roadmap. |

**Layout (top → bottom)**
1. Hero card (white, rounded-2xl, shadow): H1 "Explore Hot Topics" (indigo→purple gradient text), sub "Choose a course and start your learning journey today".
2. 5 category sections, each: H2 + short gradient underline bar, then a 1/2/3-column grid of course cards.
3. Course card: tinted gradient background, gradient icon tile (brand icon), name, "Start Learning →". Hover = scale 105 + shadow.

**Data (hard-coded, 30 courses)** — names are CamelCase keys, displayed by inserting spaces.
- **Core Language (10):** JavaScript, Python, Java, C++, C, Go, Ruby, Rust, Swift, TypeScript
- **Web & Mobile Development (5):** FullStackWebDevelopment, FrontendDevelopmentwithReact, BackendDevelopmentwithNodejs, MobileAppDevelopmentwithFlutter, ProgressiveWebApps
- **AI & ML (5):** ArtificialIntelligence, MachineLearning, DeepLearning, NaturalLanguageProcessing, ComputerVision
- **Cybersecurity & Networks (5):** ComputerNetworks, CybersecurityFundamentals, EthicalHackingandPenetrationTesting, Cryptography, NetworkSecurity
- **Data & Cloud (5):** DataScience, BigDataAnalytics, CloudComputingwithAWS, DevOpsandContinuousIntegration, InternetofThings

**Action:** click → `navigate('/CourseRoadmap/<CourseKey>')`.

**Issues:** display names come out odd ("Java Script", "Frontend Developmentwith React"); no search; every card looks the same weight; gradient-heavy.

---

## 2. Course Roadmap

| | |
|---|---|
| Route | `/CourseRoadmap/:courseName?` |
| Source | `src/pages/RoadMap.jsx` (1257 lines) |
| Auth | Public (progress is tracked only when logged in) |
| Purpose | Generate an AI learning path for any course, show it as a node graph, explain modules/topics with AI, show YouTube tutorials. |

**Layout**
1. Header panel: H1 "Course Roadmap" (gradient text), sub "Generate or explore comprehensive learning paths".
   - Form: text input "Enter course name (e.g., Machine Learning, JavaScript)" with clear (×) button + "Generate Course" button (spinner "Generating…").
   - Error box (red) if generation fails — live site shows "Failed to fetch".
   - Course info card: course `title` + one-line `description`.
   - Course tabs: horizontal pills of every course generated before (from `localStorage.availableCourses`), active one gradient.
2. Two-column area (xl: 3/4 + 1/4):
   - **Learning Path** card: legend dots Beginner (emerald) / Intermediate (sky) / Advanced (indigo). SVG graph: modules placed by prerequisite level (x = level × 220, y = index × 140), 170px rounded rects with gradient by difficulty, bezier connectors with arrowheads, selected module gets amber outline. Empty state "Enter a course name above to generate a learning roadmap". Loading spinner "Generating course roadmap…".
   - **Module Details** (sticky): title, description, difficulty badge, duration, "Topics Covered" as clickable chips, Prerequisites list (by title), "← Back to module overview" when a topic is selected. Empty: "Select a module from the roadmap to view details".
3. **Related Video Tutorials** (only when a module is selected): 6 YouTube results (3-col grid) with thumbnail, title, channel, description; skeleton while loading; click opens modal.
4. **AI-Enhanced Content** card ("powered by Gemini 2.0"): markdown from AI rendered with a hand-written regex markdown→HTML converter (`dangerouslySetInnerHTML`). Skeleton while loading. Empty: "No Content Selected".
5. **Video modal:** title + channel, close button, 16:9 YouTube embed (autoplay), description, "Watch on YouTube" link. Click backdrop to close.

**Logic**
- URL param → `courseKey = lower-case, spaces removed`; added to `availableCourses`; if no data in `courses[courseKey]`, call AI.
- Form submit → same key normalising; skips duplicates (case-insensitive).
- AI prompt #1 (roadmap) returns JSON:
  ```json
  { "<courseKey>": { "title": "", "description": "",
      "modules": [ { "id": 1, "title": "", "description": "", "topics": [""],
                     "duration": "X weeks", "difficulty": "Beginner|Intermediate|Advanced",
                     "prerequisites": [ids] } ] } }
  ```
  Parsed with regex `\{[\s\S]*\}`, merged into `courses`, saved to `localStorage.roadmapCourses`.
- Module click → `trackModuleView(course, id, title)` + YouTube search `"<course title> <module title> tutorial"` + AI prompt #2 (module overview, 7 headings: overview, key concepts, applications, skills, resources, challenges, career relevance).
- Topic click → `trackTopicView(...)` + YouTube search including topic + AI prompt #3 (topic deep-dive, 6 points, short, bullets).
- YouTube: `googleapis.com/youtube/v3/search`, `maxResults=15`, `videoDuration=medium`, filters out "#shorts", keeps 6. Key `VITE_YOUTUBE_API_KEY` (client-side).

**Issues:** AI broken on live; graph is hard to read for > 8 modules and scrolls sideways; no "mark module complete" button even though `markModuleCompleted` exists; markdown converter is fragile; lots of console.log.

---

## 3. Progress Dashboard

| | |
|---|---|
| Route | `/Dashboard` |
| Source | `src/pages/Dashboard.jsx`, `src/context/ProgressContext.jsx` |
| Auth | Shows a sign-in prompt when logged out |
| Purpose | Show learning stats computed from roadmap activity. |

**Logged-out state:** centred glass card, graduation-cap icon, "Welcome to Your Learning Dashboard", "Sign in to track your progress and unlock achievements", button "Sign In to Continue" → `/auth/login`.

**Logged-in layout**
1. Welcome card: "Welcome Back! 👋", "Track your learning progress and achievements", button "Explore Courses" → `/`.
2. 4 stat cards (count-up animation, 1s): Modules Viewed, Topics Mastered, Current Streak (days), Active Courses.
3. "Your Achievements" (only unlocked ones shown):
   | Badge | Rule |
   |---|---|
   | First Steps | ≥ 1 module viewed |
   | Curious Mind | ≥ 5 topics |
   | Consistent | streak ≥ 3 |
   | Week Warrior | streak ≥ 7 |
   | Multitasker | ≥ 3 courses |
   | Dedicated | ≥ 10 modules |
   | Knowledge Seeker | ≥ 20 topics |
4. Left (2/3) "Your Learning Path": one card per course — title, "X of N modules viewed", "Continue →" (→ roadmap), progress bar (% = modules viewed / total modules, capped 100), mini stats Modules / Topics / Streak, "N day streak!" / "Start your streak today!", "N days active". Click card = select it for the heatmap. Empty: "Start Your Journey!" + "Browse Courses".
5. Right (1/3):
   - "Activity Heatmap": last 14 days of the selected course, 7-col grid, colour by topics viewed (0 / <3 / <6 / ≥6), legend Less→More.
   - "Performance Insights": Total Courses, Avg. Modules/Course, Learning Streak label (🌱 Begin Today / 💪 Good Start / 👍 Great! / 🔥 On Fire!), Total Days Active.
   - Quote card: "The expert in anything was once a beginner."

**Data model** (`localStorage["progress_<email>"]`):
```
{ [courseKey]: {
    modulesViewed: { "module_<id>": { id, title, firstViewed, lastViewed, viewCount, topics[] } },
    topicsViewed:  { "<moduleId>_<Topic_Name>": { moduleId, moduleTitle, topicName, firstViewed, lastViewed, viewCount } },
    completedModules: { "module_<id>": { id, title, completedDate } },
    dailyActivity: { "YYYY-MM-DD": { modulesViewed[], topicsViewed[], timestamp } },
    startedDate, lastActiveDate } }
```
Streak = consecutive days back from today that have an entry in `dailyActivity`. Total modules per course come from `localStorage.roadmapCourses`.

**Issues:** "Topics Mastered" really means "topics viewed"; progress only lives in one browser; "Completed" is never set from UI.

---

## 4. Interview Preparation Hub

| | |
|---|---|
| Route | `/Interview` |
| Source | `src/pages/interview.jsx` |
| Auth | Public |
| Purpose | Pick an interview category. |

**Layout**
1. Full-width blue→purple gradient banner: "Interview Preparation Hub" / "Master the art of technical interviews with our comprehensive resources".
2. "Explore Interview Categories" + sub text.
3. Pill search input "Search for topics, questions, or technologies..." — filters by title, description, topic names.
4. 3-col grid of 6 cards: coloured gradient header with big lucide icon, title + count badge, description, 5 topic bullets, two stat labels, button "Explore <title>".

**Data (hard-coded)**
| Category | Count | Topics | Stat |
|---|---|---|---|
| Frontend Development | 180+ | React.js & Hooks, JavaScript ES6+, CSS & Responsive Design, State Management, Performance Optimization | 15+ Frameworks |
| Backend Development | 220+ | API Design & Development, Database Systems, Authentication & Security, Node.js & Express, Server Architecture | 12+ Technologies |
| DSA in C++ | 300+ | Arrays & Strings, Linked Lists, Trees & Graphs, Sorting & Searching, Dynamic Programming, Recursion & Backtracking, Greedy Algorithms, STL Library | All Difficulty Levels |
| System Design | 80+ | Distributed Systems, Microservices Architecture, Database Sharding, Load Balancing, Caching Strategies | 25+ Design Patterns |
| Behavioral Interviews | 150+ | Leadership Questions, Conflict Resolution, Project Management, Team Collaboration, STAR Method Responses | 12+ Categories |
| Language-Specific | 250+ | Python Development, Java Programming, JavaScript Mastery, Golang Essentials, C# & .NET Framework | 8+ Languages |

Each also has a `longDescription` (shown on the detail page). Every card says "AI Generated Questions".

**Action:** button → `navigate('/interview-questions', { state: { category } })` (icon removed first).

**Issues:** cards ignore dark mode; whole card has pointer cursor but only the button works; counts are made-up numbers.

---

## 5. Interview Questions (category detail)

| | |
|---|---|
| Route | `/interview-questions` (category passed in router `state`, so refresh = "Category Not Found") |
| Source | `src/pages/interviewQues.jsx` |
| Auth | **Protected** — logged out → redirect `/AuthError` |
| Purpose | Generate and browse AI interview questions for the category. |

**Layout**
1. Coloured banner (category colour): "← Back to Categories" → `/Interview`, H1 title, long description, topic chips.
2. Tabs: "Questions (n)" / "Resources (n)" (resources is always 0 — no data exists).
3. Toolbar: topic `<select>` (All Topics + each topic) + "Generate Questions[ for <topic>]" button (spinner "Generating..."), red error text.
4. Debug box (yellow) on failure: "Possible issues: API key…, rate limits…, response format…, network…".
5. Filters: search input "Search questions..." + difficulty select (All / Easy / Medium / Hard).
6. Question list (accordion): difficulty badge (green/yellow/red), clock + time estimate, star + companies, topic tag, title, 2-line description, chevron. Expanded: "Solution:" in a `<pre>`.
7. Empty: book icon, "No questions found", "Generate questions using the button above…" + button.

**Logic**
- On load: generates 1 question for the first topic.
- Generate: one AI call per topic, sequential, 800 ms delay, appends as they arrive.
- AI returns JSON `{ title, description, difficulty: easy|medium|hard, timeEstimate, companies[], solution }`; id + topic added.
- On any failure: falls back to 2 hard-coded samples (BST, Merge Sort) — so the page "works" but shows the same 2 questions.
- Questions are not saved anywhere (lost on refresh).

---

## 6. Login

| | |
|---|---|
| Route | `/auth/login` |
| Source | `src/pages/Auth/login.jsx` (inside `Auth.jsx` centred wrapper) |
| Auth | Public |

White card: "Welcome Back" / "Sign in to access your account"; Email (mail icon, placeholder name@example.com); Password (lock icon, eye toggle); "Forgot password?" (dead `#` link); "Sign In" (blue); "Login with Google" (red gradient); "Don't have an account? Sign up" (button calls an undefined `switchToSignup` prop → does nothing).

Logic: Firebase `signInWithEmailAndPassword` / `signInWithPopup(Google)` → `getIdToken()` → `AuthContext.login(email, token)` → navigate `/`. Errors via `alert()`.

## 7. Sign Up

| | |
|---|---|
| Route | `/auth/signup` |
| Source | `src/pages/Auth/signup.jsx` |

Same card: "Create Account" / "Sign up to get started"; Email; Password ("Create a password", eye toggle); "Create Account"; "Signup with Google"; "Already have an account? Sign in". Firebase `createUserWithEmailAndPassword` → same flow as login. No name field, no password rules, no confirm.

## 8. Not Authorized

| | |
|---|---|
| Route | `/AuthError` |
| Source | `src/components/NotAuthorized.jsx` |

Grey full-screen, "🚫 You are not authorized", "Please log in to access this page.", red gradient "Go to Login". Rendered outside the layout (no header/sidebar). After login the user is not returned to the page they wanted.

## 9. Catch-all
`*` → redirect `/`.

---

## 10. Environment / services
| Var | Used by |
|---|---|
| `GEMINI_API_KEY` | AI calls (roadmap, module/topic content, interview questions) |
| `VITE_FIREBASE_API_KEY` | Firebase Auth (project `career-roadmap-66ef0`, rest of config hard-coded) |
| `VITE_YOUTUBE_API_KEY` | YouTube search on roadmap page |

Model named in code: `gemini-3.1-flash-lite-preview`.
