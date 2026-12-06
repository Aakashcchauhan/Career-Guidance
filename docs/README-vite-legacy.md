# 🎓 Career Guidance Platform

> An intelligent, AI-powered learning platform that empowers students and professionals to discover courses, generate personalized learning roadmaps, track progress, and ace interviews.

[![React](https://img.shields.io/badge/React-19.0.0-blue?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.2.0-purple?logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1.4-38B2AC?logo=tailwindcss)](https://tailwindcss.com)
[![Firebase](https://img.shields.io/badge/Firebase-11.6.0-FFCA28?logo=firebase)](https://firebase.google.com)
[![Node](https://img.shields.io/badge/Node.js-18+-green?logo=nodedotjs)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running the Application](#-running-the-application)
- [API Integration](#-api-integration)
- [Routing Guide](#-routing-guide)
- [Architecture](#-architecture)
- [Data Flow](#-data-flow)
- [Security](#-security)
- [Known Limitations](#-known-limitations)
- [Future Improvements](#-future-improvements)
- [Contributing](#-contributing)
- [Support](#-support)

## 🎯 Overview

Career Guidance is a comprehensive learning management platform designed to help students and professionals:
- 🗂️ **Organize Learning**: Generate AI-powered structured roadmaps for any course or skill
- 📚 **Learn Effectively**: Access AI explanations, YouTube tutorials, and curated resources
- 📊 **Track Progress**: Monitor learning milestones, daily activity, and achievement streaks
- 🎤 **Interview Ready**: Prepare for technical and behavioral interviews with AI-generated questions
- 🎨 **Personalized Experience**: Dark/light themes and voice-enabled accessibility features

The application is built with modern UI patterns, robust authentication, and optimized performance using Vite and React 19.

## ✨ Key Features

### 1️⃣ AI Course Roadmap Generation
Leverage Google's Gemini API to create structured, personalized learning paths:
- **Intelligent Structure**: Generates JSON-based roadmaps with organized modules
- **Rich Metadata**: Each module includes:
  - `title` - Module name
  - `description` - Overview of module content
  - `topics` - Sub-topics and learning objectives
  - `duration` - Estimated time to complete
  - `difficulty` - Skill level (beginner, intermediate, advanced)
  - `prerequisites` - Required prior knowledge
- **Smart Input**: Supports both predefined popular courses and custom user-entered topics
- **Local Persistence**: All generated roadmaps stored in browser localStorage for offline access

**Example Workflow:**
1. User navigates to `/CourseRoadmap`
2. Enters "React.js" or selects from predefined topics
3. Gemini generates structured roadmap in seconds
4. User can explore modules, view details, and track progress

### 2️⃣ AI Topic & Module Learning Assistant
Comprehensive learning explanations powered by Gemini API:
- **Smart Explanations**: Generates detailed, markdown-formatted content for each topic
- **Rich Content**: Includes:
  - Practical usage examples
  - Key concepts and definitions
  - Real-world applications
  - Learning recommendations
  - Best practices and tips
- **Context-Aware**: Explanations tailored to selected course/module/topic combination
- **Readable Format**: Rendered as clean markdown with proper formatting

### 3️⃣ YouTube Integration
Seamless access to video tutorials and learning resources:
- **Dynamic Search**: Builds intelligent search queries from selected course/module/topic
- **Quality Filtering**: Intelligently filters out low-quality short-form content
- **Embedded Videos**: Watch tutorials directly within the app
- **Quick Learning**: Supports rapid in-app learning workflow
- **Powered By**: YouTube Data API v3

### 4️⃣ Progress Analytics Dashboard
Comprehensive learning analytics and achievement tracking:
- **Metrics Tracked**:
  - Modules viewed
  - Topics explored
  - Daily activity logs
  - Current learning streak
  - Overall progress percentage
- **Visual Analytics**: 
  - Activity heatmaps
  - Progress charts and widgets
  - Milestone celebrations
- **Smart Calculation**: Computes progress relative to actual roadmap module count
- **Motivational**: Achievement badges and streak counters to encourage consistency
- **User-Specific**: Per-user data stored securely with Firebase authentication

### 5️⃣ Interview Preparation Hub
Complete interview readiness platform with category-based questions:
- **Categories**:
  - 💻 Frontend Development
  - 🖥️ Backend Development
  - 🔗 Data Structures & Algorithms (DSA)
  - 🏗️ System Design
  - 👔 Behavioral Questions
  - 🌐 Language-Specific Tracks (JavaScript, Python, Java, etc.)
- **Features**:
  - AI-generated questions on-demand
  - Difficulty-level filtering
  - Topic-based organization
  - Search and filter capabilities
  - Fallback sample questions for reliability
- **Protected Access**: Interview questions page is protected - requires authentication

### 6️⃣ Authentication & Access Control
Secure, flexible user authentication:
- **Multiple Auth Methods**:
  - Email/Password signup and login
  - Google OAuth sign-in
  - Firebase-based authentication
- **Route Protection**: 
  - Protected routes for premium features
  - Automatic redirection for unauthorized access
  - Unauthorized access page (`NotAuthorized.jsx`)
- **Session Management**:
  - Auth tokens stored securely
  - Session persistence via localStorage
  - Automatic logout on token expiration
- **User Profiles**: Store user-specific settings and progress

### 7️⃣ Dark/Light Theme System
Modern theming with persistent preferences:
- **Global Theme Context**: 
  - Centralized theme state management
  - Easy switching between light and dark modes
- **Persistent Storage**: 
  - Theme preference saved to cookies
  - Automatically loads on app startup
- **Beautiful UI**: 
  - Tailwind CSS gradient backgrounds
  - Smooth theme transitions
  - Responsive design that works on all devices

### 8️⃣ Accessibility Features
Voice and audio capabilities for enhanced learning:
- **Speech Recognition**: 
  - `react-speech-recognition` integration
  - Hands-free navigation
  - Voice-based input
- **Text-to-Speech**: 
  - `react-text-to-speech` support
  - Listen to explanations and questions
  - Accessibility for visual impairments

### 9️⃣ Data Persistence Strategy
Smart local and cloud data management:
- **Browser Storage**: Course data and progress in localStorage
- **Cloud Sync**: User data synchronized via Firebase
- **Per-User Storage**: Progress tracked per authenticated user
- **Session Continuity**: Data persists across browser sessions
- **Offline Access**: Local roadmaps accessible without internet

## 🛠 Tech Stack

### Frontend Framework & Build
| Tool | Version | Purpose |
|------|---------|---------|
| React | 19.0.0 | UI library |
| Vite | 6.2.0 | Build tool & dev server |
| React Router DOM | 7.5.1 | Client-side routing |
| TypeScript Support | Built-in | Type safety |

### Styling & UI
| Tool | Version | Purpose |
|------|---------|---------|
| Tailwind CSS | 4.1.4 | Utility-first CSS |
| Lucide React | 0.488.0 | Modern SVG icons |
| React Icons | 5.5.0 | Icon library |
| PostCSS | 8.5.3 | CSS processing |
| Autoprefixer | 10.4.21 | Browser compatibility |

### Backend & APIs
| Tool | Version | Purpose |
|------|---------|---------|
| Express.js | 5.2.1 | Node.js server framework |
| Firebase | 11.6.0 | Backend-as-a-Service |
| Google Generative AI | Latest | Gemini API for AI features |
| YouTube Data API | v3 | Video search and integration |
| Axios | 1.8.4 | HTTP client |

### Accessibility & Features
| Tool | Version | Purpose |
|------|---------|---------|
| React Speech Recognition | 4.0.0 | Voice input |
| React Text-to-Speech | 2.0.0 | Audio output |
| js-cookie | 3.0.5 | Cookie management |
| node-fetch | 3.3.2 | Server-side HTTP requests |

### Development & Quality
| Tool | Version | Purpose |
|------|---------|---------|
| ESLint | 9.21.0 | Code linting |
| dotenv | 16.6.1 | Environment variables |
| Google Auth Library | 10.6.2 | OAuth authentication |

## 📁 Project Structure

```
Career-Guidance/
│
├── 📄 package.json                  # Dependencies and npm scripts
├── 📄 vite.config.js                # Vite bundler configuration
├── 📄 tailwind.config.js            # Tailwind CSS setup
├── 📄 eslint.config.js              # ESLint rules
├── 📄 index.html                    # HTML entry point
├── 📄 .env                          # Environment variables (⚠️ never commit)
├── 📄 README.md                     # This file
│
├── 📂 public/                       # Static assets
│   └── (favicon, static files)
│
├── 📂 server/                       # Backend server
│   └── 📄 genai.js                 # Generative AI API integration
│       ├── Handles Gemini requests
│       ├── OAuth token management
│       ├── Service account auth
│       └── API endpoint setup
│
└── 📂 src/                          # Source code
    ├── 📄 main.jsx                  # React entry point
    ├── 📄 App.jsx                   # Root app component with routing
    ├── 📄 index.css                 # Global styles
    │
    ├── 📂 components/               # Reusable React components
    │   ├── 📂 Auth/
    │   │   └── 📄 Auth.jsx          # Authentication wrapper component
    │   │
    │   ├── 📂 Home/
    │   │   ├── 📄 layout.jsx        # Main page layout wrapper
    │   │   ├── 📄 header.jsx        # Top navigation bar
    │   │   └── 📄 Sidebar.jsx       # Side navigation menu
    │   │
    │   ├── 📄 ProtectedRoute.jsx    # Route protection component
    │   ├── 📄 NotAuthorized.jsx     # Access denied page
    │   └── 📄 Footer.jsx            # Footer component
    │
    ├── 📂 pages/                    # Page components (full page views)
    │   ├── 📄 Home.jsx              # Landing page
    │   │   ├── Feature showcase
    │   │   ├── Popular topics selection
    │   │   └── Call-to-action buttons
    │   │
    │   ├── 📄 RoadMap.jsx           # Course roadmap generator & explorer
    │   │   ├── Roadmap generation form
    │   │   ├── Module display
    │   │   ├── Topic details
    │   │   └── Progress tracking
    │   │
    │   ├── 📄 Dashboard.jsx         # User analytics & progress dashboard
    │   │   ├── Learning statistics
    │   │   ├── Activity charts
    │   │   ├── Progress percentage
    │   │   └── Achievement badges
    │   │
    │   ├── 📄 interview.jsx         # Interview prep category hub
    │   │   ├── Category selection
    │   │   ├── Search functionality
    │   │   └── Question listing
    │   │
    │   ├── 📄 interviewQues.jsx     # Interview questions detail page
    │   │   ├── Question generation
    │   │   ├── Difficulty filtering
    │   │   └── Practice questions
    │   │
    │   └── 📂 Auth/                 # Authentication pages
    │       ├── 📄 login.jsx         # Login form page
    │       │   ├── Email/password login
    │       │   ├── Google OAuth button
    │       │   └── Signup link
    │       │
    │       └── 📄 signup.jsx        # Registration form page
    │           ├── Signup form
    │           ├── Validation
    │           └── Login redirect link
    │
    ├── 📂 context/                  # React Context API state management
    │   ├── 📄 AuthContext.jsx       # Authentication state
    │   │   ├── User login/logout
    │   │   ├── Session management
    │   │   └── User profile data
    │   │
    │   ├── 📄 FirebaseContext.jsx   # Firebase initialization
    │   │   ├── Config setup
    │   │   ├── Database references
    │   │   └── Collection helpers
    │   │
    │   ├── 📄 ProgressContext.jsx   # Learning progress tracking
    │   │   ├── Course completion
    │   │   ├── Time tracking
    │   │   └── Statistics
    │   │
    │   └── 📄 ThemeContext.jsx      # Dark/light theme
    │       ├── Theme state
    │       ├── Toggle functionality
    │       └── Persistent storage
    │
    └── 📂 assets/                   # Images, fonts, and media files
        └── (Images and static resources)
```

## 🚀 Installation

### Prerequisites
Ensure you have the following installed:
- **Node.js** 18 or higher (includes npm)
- **Git** for version control
- **Firebase Account** - [Create here](https://console.firebase.google.com)
- **Google Cloud Project** - [Create here](https://console.cloud.google.com)

### Step 1: Clone the Repository
```bash
git clone https://github.com/Aakashcchauhan/Career-Guidance.git
cd Career-Guidance
```

### Step 2: Install Dependencies
```bash
npm install
```
This installs all required packages from `package.json`.

### Step 3: Create Environment Variables File
Create a `.env` file in the root directory:
```bash
touch .env
```

Add the following variables (see Configuration section for how to obtain these):
```env
# Firebase Configuration (Required)
VITE_FIREBASE_API_KEY=your_firebase_api_key_here

# YouTube API (For video integration)
VITE_YOUTUBE_API_KEY=your_youtube_api_key_here

# Google Generative AI (For roadmap & question generation)
GEMINI_API_KEY=your_gemini_api_key_here

# AI Model Selection
MODEL=gemini-3.1-flash-lite-preview
```

**⚠️ IMPORTANT**: Never commit `.env` to version control. It contains sensitive API keys!

## ⚙️ Configuration

### 1. Firebase Setup

**Step 1**: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a new project"
3. Enter project name (e.g., "Career-Guidance")
4. Follow the setup wizard

**Step 2**: Configure Authentication
1. In Firebase Console → Authentication
2. Go to "Sign-in method"
3. Enable "Email/Password"
4. Enable "Google" (if desired)
5. Add authorized domains

**Step 3**: Get Firebase Config
1. Project Settings → Your apps
2. Select Web app (or create one)
3. Copy the configuration object
4. Extract `apiKey` and set as `VITE_FIREBASE_API_KEY`

**Step 4**: Setup Firestore Database (Optional)
1. Go to "Firestore Database"
2. Click "Create database"
3. Start in test mode (or production with rules)
4. Collections will be created automatically as needed

### 2. Google Generative AI (Gemini) Setup

**Step 1**: Get Gemini API Key
1. Visit [Google AI Studio](https://aistudio.google.com)
2. Click "Get API Key"
3. Create new API key in Google Cloud Console
4. Copy the key

**Step 2**: Set Environment Variable
```env
GEMINI_API_KEY=your_key_here
MODEL=gemini-3.1-flash-lite-preview
```

**Optional**: Alternative OAuth Setup
If using OAuth with service account:
1. Go to Google Cloud Console
2. Create a service account
3. Download JSON key file
4. Set `SERVICE_ACCOUNT_JSON` environment variable

### 3. YouTube API Setup

**Step 1**: Enable YouTube Data API
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project or select existing
3. Search for "YouTube Data API v3"
4. Click "Enable"

**Step 2**: Create API Key
1. Go to "Credentials"
2. Click "Create Credentials" → "API Key"
3. Copy the generated key

**Step 3**: Set Environment Variable
```env
VITE_YOUTUBE_API_KEY=your_key_here
```

### 4. Verify Configuration
Test that all APIs are working:
```bash
# Check environment variables are loaded
npm run dev
# The app should start without errors on http://localhost:5173
```

## 🎯 Running the Application

### Development Mode
Start the development server with hot module replacement:
```bash
npm run dev
```
- Opens on `http://localhost:5173`
- Auto-reloads on file changes
- Shows errors in browser console

### Production Build
Create an optimized production bundle:
```bash
npm run build
```
- Minifies and optimizes code
- Creates `/dist` folder with static files
- Ready for deployment

### Preview Production Build
Test the production build locally:
```bash
npm run preview
```
- Runs the optimized build locally
- Helps catch production-specific issues

### Code Quality
Run ESLint to check code quality:
```bash
npm run lint
```
- Finds code quality issues
- Checks style consistency
- Can auto-fix some issues with `npm run lint -- --fix`

### All Available Scripts
```json
{
  "dev": "vite --host",
  "build": "vite build",
  "preview": "vite preview",
  "lint": "eslint ."
}
```

## 🔌 API Integration

### Backend Server (Express.js)

**Location**: `server/genai.js`

**Features**:
- Handles Google Generative AI API requests
- Manages OAuth authentication
- Supports both API key and service account auth
- Implements error handling and retries

**Running the Server**:
```bash
# Make sure GEMINI_API_KEY is set in .env
node server/genai.js
```

### API Endpoints

#### 1. Roadmap Generation
```
POST /api/generate-roadmap
Content-Type: application/json

{
  "course": "React.js",
  "level": "beginner"
}

Response:
{
  "modules": [
    {
      "title": "React Basics",
      "description": "...",
      "topics": ["JSX", "Components", ...],
      "duration": "2 weeks",
      "difficulty": "beginner",
      "prerequisites": ["HTML", "JavaScript"]
    }
  ]
}
```

#### 2. Topic Explanation
```
POST /api/explain-topic
Content-Type: application/json

{
  "course": "React.js",
  "topic": "JSX"
}

Response:
{
  "explanation": "JSX is a syntax extension...",
  "examples": ["..."],
  "resources": ["..."]
}
```

#### 3. Interview Questions
```
POST /api/generate-questions
Content-Type: application/json

{
  "category": "frontend",
  "difficulty": "medium",
  "count": 5
}

Response:
{
  "questions": [
    {
      "question": "What is...",
      "difficulty": "medium",
      "category": "frontend"
    }
  ]
}
```

### Firebase Services

**Authentication**:
```javascript
import { auth } from './context/FirebaseContext';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

// Login
const user = await signInWithEmailAndPassword(auth, email, password);

// Signup
const newUser = await createUserWithEmailAndPassword(auth, email, password);
```

**Firestore Database**:
```javascript
import { db } from './context/FirebaseContext';
import { collection, addDoc, getDocs } from 'firebase/firestore';

// Add data
await addDoc(collection(db, 'users'), userData);

// Read data
const snapshot = await getDocs(collection(db, 'users'));
```

### External API Integrations

**YouTube API**:
- Dynamically searches for tutorial videos
- Built-in quality filtering
- Embedded video player support

**Google Gemini API**:
- Powers roadmap generation
- Creates AI explanations
- Generates interview questions

## 🗺️ Routing Guide

### Application Routes

| Route | Component | Auth Required | Description |
|-------|-----------|---------------|----|
| `/` | `Home.jsx` | ❌ No | Landing page with feature showcase |
| `/CourseRoadmap` | `RoadMap.jsx` | ❌ No | Generate and explore learning roadmaps |
| `/CourseRoadmap/:courseName` | `RoadMap.jsx` | ❌ No | Roadmap for specific course |
| `/Dashboard` | `Dashboard.jsx` | ❌ No | User progress analytics (shows data if logged in) |
| `/Interview` | `interview.jsx` | ❌ No | Interview prep category hub |
| `/interview-questions` | `interviewQues.jsx` | ✅ **Yes** | Interview questions (Protected) |
| `/auth` | `Auth.jsx` | ❌ No | Auth page wrapper |
| `/auth/login` | `login.jsx` | ❌ No | Login form |
| `/auth/signup` | `signup.jsx` | ❌ No | Signup form |
| `/NotAuthorized` | `NotAuthorized.jsx` | ❌ No | Access denied page |

### Route Protection

**Protected Routes** use `ProtectedRoute` component:
```javascript
<Route
  path="/interview-questions"
  element={
    <ProtectedRoute>
      <InterviewQuestion />
    </ProtectedRoute>
  }
/>
```

**Behavior**:
- Checks user authentication status
- Redirects unauthenticated users to login
- Shows "Not Authorized" page if access denied

## 🏗️ Architecture

### State Management

The application uses **React Context API** for global state:

```
App.jsx
├── ThemeProvider (Theme switching)
│   └── ProgressProvider (Progress tracking)
│       └── Router
│           ├── AuthContext (User authentication)
│           ├── FirebaseContext (Firebase config)
│           └── Route Components
```

### Data Flow

**Roadmap Generation Flow**:
```
User Input
    ↓
RoadMap.jsx (component)
    ↓
Gemini API (genai.js)
    ↓
JSON Roadmap Response
    ↓
localStorage (persistence)
    ↓
UI Render (modules, topics)
```

**Authentication Flow**:
```
Signup/Login Form
    ↓
Firebase Auth
    ↓
Auth Token (JWT)
    ↓
localStorage (session)
    ↓
AuthContext Update
    ↓
Protected Routes Check
```

**Progress Tracking Flow**:
```
User Action (view module, complete topic)
    ↓
ProgressContext Update
    ↓
Calculate Statistics
    ↓
localStorage Save (per user)
    ↓
Dashboard Display
```

### Component Hierarchy

```
App.jsx (Root)
├── ThemeProvider
│   └── ProgressProvider
│       ├── Router
│       │   ├── Layout.jsx
│       │   │   ├── Header.jsx
│       │   │   ├── Sidebar.jsx
│       │   │   ├── Routes
│       │   │   │   ├── Home.jsx
│       │   │   │   ├── RoadMap.jsx
│       │   │   │   ├── Dashboard.jsx
│       │   │   │   ├── Interview.jsx
│       │   │   │   └── interviewQues.jsx (Protected)
│       │   │   └── Footer.jsx
│       │   └── Auth.jsx
│       │       ├── login.jsx
│       │       └── signup.jsx
```

## 🔐 Security

### Environment Variables
- Never commit `.env` file to git
- Sensitive keys: Firebase, Gemini, YouTube
- Use `.gitignore` to exclude `.env`

### Authentication
- Firebase handles password hashing
- Tokens stored securely in localStorage
- Session auto-logout on expiration
- Protected routes check auth status

### API Keys
- Different API keys for different services
- Rotate keys if exposed
- Use service accounts for server-side requests
- Implement rate limiting in production

### Data Protection
- User data encrypted in Firebase
- HTTPS only in production
- Input validation on forms
- XSS protection with React escaping

### Best Practices
```javascript
// ✅ DO: Use environment variables
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

// ❌ DON'T: Hardcode sensitive data
const apiKey = "AIzaSy..."; // NEVER!

// ✅ DO: Validate user input
if (input.trim().length > 0) { ... }

// ❌ DON'T: Trust client-side data
// Always validate on server
```

## ⚠️ Known Limitations

### Current Issues
1. **localStorage-based Progress**: Progress is stored locally, not synced to cloud
   - **Workaround**: Implement Firestore integration for multi-device sync
   
2. **Inconsistent Env Keys**: Different pages use different environment variable names
   - `VITE_GEMINI_API_KEY` vs `AI_API_KEY`
   - **Workaround**: Unify to single `VITE_GEMINI_API_KEY` across all pages

3. **Interview Generation Reliability**: Depends on Gemini's JSON formatting
   - **Workaround**: Use fallback sample questions if generation fails

4. **No Rate Limiting**: API calls can be throttled without limits
   - **Workaround**: Implement backend rate limiting middleware

5. **Limited Error Handling**: Some API errors show generic messages
   - **Workaround**: Add specific error boundaries

## 🚀 Future Improvements

### Priority 1 (High Impact)
- [ ] Move progress persistence to Firestore for cloud sync
- [ ] Unify environment variable names across codebase
- [ ] Add comprehensive error boundary components
- [ ] Implement loading skeletons for better UX
- [ ] Add unit tests for context and components

### Priority 2 (Medium Impact)
- [ ] Role-based access control (RBAC)
- [ ] Advanced analytics and insights
- [ ] Offline mode with service workers
- [ ] Dark mode for code editors
- [ ] Mobile app with React Native

### Priority 3 (Nice to Have)
- [ ] Collaborative learning (share roadmaps)
- [ ] Peer discussion forums
- [ ] Certification tracking
- [ ] Social features (follow users, achievements)
- [ ] Integration with coding platforms (LeetCode, HackerRank)

## 🤝 Contributing

### How to Contribute

1. **Fork the Repository**
   ```bash
   # Click "Fork" on GitHub
   ```

2. **Clone Your Fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Career-Guidance.git
   cd Career-Guidance
   ```

3. **Create Feature Branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

4. **Make Changes**
   - Write clean, well-documented code
   - Follow ESLint rules
   - Test your changes locally

5. **Commit Changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```

6. **Push to Branch**
   ```bash
   git push origin feature/amazing-feature
   ```

7. **Open Pull Request**
   - Describe what you changed
   - Explain why the change is needed
   - Link any related issues

### Code Guidelines

```javascript
// ✅ Good Code
const generateRoadmap = async (course) => {
  try {
    const roadmap = await fetchRoadmap(course);
    return roadmap;
  } catch (error) {
    console.error('Failed to generate roadmap:', error);
    throw error;
  }
};

// ❌ Bad Code
const gen = async (c) => {
  return await fetch(`/api/roadmap?c=${c}`).then(r => r.json());
};
```

### Commit Message Format
```
feat: add new feature
fix: fix a bug
docs: update documentation
style: code style changes (no logic change)
refactor: refactor code
test: add/update tests
chore: update dependencies
```

## 📧 Support

### Getting Help
1. **Check Documentation**: Read this README thoroughly
2. **Search Issues**: Check [GitHub Issues](https://github.com/Aakashcchauhan/Career-Guidance/issues)
3. **Stack Overflow**: Tag questions with `career-guidance` or `react`
4. **Discord/Community**: Join community discussions

### Reporting Issues
```
Title: Brief description of issue
Description:
- Expected behavior
- Actual behavior
- Steps to reproduce
- Environment (OS, browser, Node version)
- Screenshots if applicable
```

### Feature Requests
```
Title: [FEATURE] Brief description

Describe the feature:
- What problem does it solve?
- How should it work?
- Any mock-ups or examples?
```

## 📚 Learning Resources

### Official Documentation
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Tailwind CSS Docs](https://tailwindcss.com)
- [Firebase Docs](https://firebase.google.com/docs)
- [React Router](https://reactrouter.com)
- [Express.js Guide](https://expressjs.com)

### Tutorials
- [React Router Tutorial](https://reactrouter.com/docs/en/v6)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Google Generative AI](https://ai.google.dev)
- [Tailwind CSS Course](https://tailwindcss.com/docs)

### Tools & Resources
- [VS Code](https://code.visualstudio.com) - Code editor
- [Firebase Console](https://console.firebase.google.com) - Backend
- [Google Cloud Console](https://console.cloud.google.com) - APIs
- [Chrome DevTools](https://developer.chrome.com/docs/devtools) - Debugging

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

MIT License allows:
- ✅ Commercial use
- ✅ Modification
- ✅ Distribution
- ✅ Private use

With conditions:
- Include license and copyright notice
- Changes must be documented

## 👨‍💼 Author & Acknowledgments

**Created by**: [Aakash Chauhan](https://github.com/Aakashcchauhan)

### Credits
- **Google**: Generative AI (Gemini) and YouTube API
- **Firebase**: Backend infrastructure
- **React Team**: Amazing UI library
- **Community**: Contributors and feedback

### Special Thanks
- The React community for excellent tools and libraries
- Firebase team for robust backend services
- Google AI team for powerful generative AI

## 📊 Project Statistics

- **Lines of Code**: ~3000+
- **Components**: 8+
- **Pages**: 7+
- **Context Providers**: 4
- **API Integrations**: 3
- **Dependencies**: 25+

## 🎯 Roadmap

### v1.0 (Current)
- ✅ Core features implemented
- ✅ Firebase authentication
- ✅ AI-powered roadmaps
- ✅ Progress tracking
- ✅ Interview preparation

### v2.0 (Planned)
- ⏳ Cloud-based progress sync
- ⏳ Advanced analytics
- ⏳ Social features
- ⏳ Mobile app

### v3.0 (Future)
- 🔮 AI tutoring system
- 🔮 Certification programs
- 🔮 Peer collaboration
- 🔮 Enterprise features

---

## 🎉 Getting Started

**Ready to start learning?**

1. Install the project: `npm install`
2. Set up your `.env` file with API keys
3. Run the dev server: `npm run dev`
4. Visit `http://localhost:5173`
5. Explore courses, generate roadmaps, and track your progress!

**Happy Learning! 🚀**

---

**Last Updated**: May 2026  
**Current Version**: 1.0.0  
**Status**: Actively Maintained ✅
