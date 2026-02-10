# 🎙️ Personal News Anchor — Application Workflow

---

## 📋 High-Level System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        PERSONAL NEWS ANCHOR                             │
│                                                                         │
│   User ──► Frontend (React) ──► Backend (Node.js/Express) ──► OpenAI   │
│     ▲                                    │                              │
│     │                              ┌─────┴─────┐                       │
│     │                              │  SQLite DB │                       │
│     │                              └─────┬─────┘                       │
│     └──── Audio Broadcast ◄──── TTS Audio Files                        │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 WORKFLOW 1: User Authentication

### Signup Flow

```
┌──────────┐     ┌──────────────┐     ┌────────────────┐     ┌──────────────┐
│  User    │     │   Frontend   │     │    Backend      │     │   Database   │
│  Browser │     │   React App  │     │  /api/auth/     │     │   SQLite     │
└────┬─────┘     └──────┬───────┘     └───────┬────────┘     └──────┬───────┘
     │                  │                      │                     │
     │  1. Fill Form    │                      │                     │
     │  (name, email,   │                      │                     │
     │   password)      │                      │                     │
     │─────────────────►│                      │                     │
     │                  │                      │                     │
     │  2. Select       │                      │                     │
     │  Interests       │                      │                     │
     │─────────────────►│                      │                     │
     │                  │                      │                     │
     │                  │  3. POST /signup      │                     │
     │                  │  {name, email,        │                     │
     │                  │   password, interests}│                     │
     │                  │─────────────────────►│                     │
     │                  │                      │                     │
     │                  │                      │  4. Check if email   │
     │                  │                      │     already exists   │
     │                  │                      │────────────────────►│
     │                  │                      │◄────────────────────│
     │                  │                      │                     │
     │                  │                      │  5. Hash password    │
     │                  │                      │     (bcrypt)         │
     │                  │                      │                     │
     │                  │                      │  6. Create User      │
     │                  │                      │────────────────────►│
     │                  │                      │                     │
     │                  │                      │  7. Create           │
     │                  │                      │  UserPreferences     │
     │                  │                      │────────────────────►│
     │                  │                      │                     │
     │                  │                      │  8. Generate JWT     │
     │                  │                      │     Token            │
     │                  │                      │                     │
     │                  │  9. {user, token}     │                     │
     │                  │◄─────────────────────│                     │
     │                  │                      │                     │
     │                  │  10. Store token in   │                     │
     │                  │      localStorage     │                     │
     │                  │                      │                     │
     │  11. Redirect    │                      │                     │
     │  to Dashboard    │                      │                     │
     │◄─────────────────│                      │                     │
     ▼                  ▼                      ▼                     ▼
```

### Login Flow

```
User ──► Enter email + password
     ──► POST /api/auth/login
     ──► Backend verifies password (bcrypt.compare)
     ──► Generate JWT token
     ──► Return {user, token}
     ──► Store token in localStorage
     ──► Redirect to Dashboard
```

---

## 📰 WORKFLOW 2: News Article Ingestion

```
┌──────────────┐     ┌────────────────┐     ┌──────────────┐     ┌────────────┐
│  Raw News    │     │  Backend API   │     │  OpenAI API  │     │  Database  │
│  Articles    │     │  /api/articles │     │  Embeddings  │     │  SQLite    │
└──────┬───────┘     └───────┬────────┘     └──────┬───────┘     └──────┬─────┘
       │                     │                      │                    │
       │  1. POST /ingest    │                      │                    │
       │  [{title, content,  │                      │                    │
       │    source, category}│                      │                    │
       │    ...]             │                      │                    │
       │────────────────────►│                      │                    │
       │                     │                      │                    │
       │                     │  2. Generate          │                    │
       │                     │  Embeddings           │                    │
       │                     │  (text-embedding-     │                    │
       │                     │   3-small)            │                    │
       │                     │─────────────────────►│                    │
       │                     │◄─────────────────────│                    │
       │                     │  [1536-dim vectors]   │                    │
       │                     │                      │                    │
       │                     │  3. Summarize each    │                    │
       │                     │  article (GPT-4o-mini)│                    │
       │                     │─────────────────────►│                    │
       │                     │◄─────────────────────│                    │
       │                     │                      │                    │
       │                     │  4. Store articles +  │                    │
       │                     │  embeddings + summaries                   │
       │                     │─────────────────────────────────────────►│
       │                     │                      │                    │
       │  5. {ingested       │                      │                    │
       │     articles}       │                      │                    │
       │◄────────────────────│                      │                    │
       ▼                     ▼                      ▼                    ▼
```

**What gets stored per article:**
- `id` (UUID)
- `title`, `content`, `source`, `category`
- `summary` (AI-generated)
- `embedding` (1536-dimensional vector as JSON)
- `published_at`

---

## 🔍 WORKFLOW 3: Semantic Search & RAG

```
┌──────────┐     ┌────────────────┐     ┌──────────────┐     ┌────────────┐
│  User    │     │  Search API    │     │  OpenAI API  │     │  Database  │
│  Query   │     │  /api/search   │     │              │     │  Articles  │
└────┬─────┘     └───────┬────────┘     └──────┬───────┘     └──────┬─────┘
     │                   │                      │                    │
     │  1. "Latest AI    │                      │                    │
     │  breakthroughs"   │                      │                    │
     │──────────────────►│                      │                    │
     │                   │                      │                    │
     │                   │  2. Generate query    │                    │
     │                   │     embedding         │                    │
     │                   │─────────────────────►│                    │
     │                   │◄─────────────────────│                    │
     │                   │                      │                    │
     │                   │  3. Fetch all         │                    │
     │                   │  article embeddings   │                    │
     │                   │─────────────────────────────────────────►│
     │                   │◄─────────────────────────────────────────│
     │                   │                      │                    │
     │                   │  4. Cosine similarity │                    │
     │                   │  computation          │                    │
     │                   │  (in-memory, JS)      │                    │
     │                   │                      │                    │
     │                   │  5. Top-K matching    │                    │
     │                   │     articles          │                    │
     │                   │                      │                    │
     │                   │  ── RAG Mode Only ──  │                    │
     │                   │  6. Feed articles to  │                    │
     │                   │  GPT-4o-mini for      │                    │
     │                   │  comprehensive answer │                    │
     │                   │─────────────────────►│                    │
     │                   │◄─────────────────────│                    │
     │                   │                      │                    │
     │  7. {articles,    │                      │                    │
     │   AI summary}     │                      │                    │
     │◄──────────────────│                      │                    │
     ▼                   ▼                      ▼                    ▼
```

---

## 🎬 WORKFLOW 4: Broadcast Generation (Main Flow)

This is the **core workflow** — the complete end-to-end process when a user clicks "Generate My Broadcast."

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                    BROADCAST GENERATION PIPELINE                             │
│                                                                              │
│  User clicks "Generate My Broadcast"                                        │
│       │                                                                      │
│       ▼                                                                      │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 1: AUTHENTICATION & SETUP         │                                │
│  │                                         │                                │
│  │  • Verify user exists (JWT token)       │                                │
│  │  • Load user preferences from DB        │                                │
│  │  • Create Broadcast record (status:     │                                │
│  │    "generating")                        │                                │
│  │  • Fetch 15 latest articles from DB     │                                │
│  └────────────────┬────────────────────────┘                                │
│                   │                                                          │
│                   ▼                                                          │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 2: 📋 CURATOR AGENT              │                                │
│  │  (AI Agent #1 — GPT-4o-mini)           │                                │
│  │                                         │                                │
│  │  Input:                                 │                                │
│  │    • 15 articles                        │                                │
│  │    • User interests + weights           │                                │
│  │      e.g. "technology (1.0),            │                                │
│  │       science (0.8), sports (0.5)"      │                                │
│  │                                         │                                │
│  │  AI Does:                               │                                │
│  │    • Reviews all articles               │                                │
│  │    • Matches to user interests          │                                │
│  │    • Selects top 5 most relevant        │                                │
│  │    • Orders for engagement              │                                │
│  │    • Flags stories for fact-checking    │                                │
│  │    • Suggests weather city              │                                │
│  │                                         │                                │
│  │  Output (structured JSON):              │                                │
│  │    {selected_indices: [2,5,1,8,3],      │                                │
│  │     lineup_rationale: "...",            │                                │
│  │     fact_check_needed: [5,8],           │                                │
│  │     weather_city: "New York"}           │                                │
│  └────────────────┬────────────────────────┘                                │
│                   │                                                          │
│                   ▼                                                          │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 3: 🔍 FACT-CHECKER TOOL          │                                │
│  │  (Mock Tool — Simulates verification)   │                                │
│  │                                         │                                │
│  │  • Receives flagged articles            │                                │
│  │  • Checks for statistical claims,       │                                │
│  │    unverified sources, outdated data    │                                │
│  │  • Returns verification status:         │                                │
│  │    ✅ verified / ⚠️ needs_review /      │                                │
│  │    ❌ disputed                          │                                │
│  │  • Adds editorial flags for journalist  │                                │
│  └────────────────┬────────────────────────┘                                │
│                   │                                                          │
│                   ▼                                                          │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 4: ✍️ JOURNALIST AGENT           │                                │
│  │  (AI Agent #2 — GPT-4o-mini)           │                                │
│  │                                         │                                │
│  │  For EACH selected article:             │                                │
│  │    • Reads article content              │                                │
│  │    • Considers fact-check flags         │                                │
│  │    • Writes 2-3 sentence broadcast      │                                │
│  │      script segment                     │                                │
│  │    • Uses cautious language if           │                                │
│  │      flagged for review                 │                                │
│  │                                         │                                │
│  │  Output:                                │                                │
│  │    [{article_id, headline,              │                                │
│  │      script_text, order}, ...]          │                                │
│  └────────────────┬────────────────────────┘                                │
│                   │                                                          │
│                   ▼                                                          │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 5: 🌤️ WEATHER ENRICHER TOOL     │                                │
│  │  (Mock Tool — Simulates weather API)    │                                │
│  │                                         │                                │
│  │  • If Curator suggested a city          │                                │
│  │  • Returns temperature, conditions,     │                                │
│  │    humidity, wind                       │                                │
│  │  • Generates broadcast-ready snippet:   │                                │
│  │    "In New York, expect partly cloudy   │                                │
│  │     skies with a high of 72°F..."       │                                │
│  └────────────────┬────────────────────────┘                                │
│                   │                                                          │
│                   ▼                                                          │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 6: 🎙️ EDITOR-IN-CHIEF AGENT     │                                │
│  │  (AI Agent #3 — GPT-4o-mini)           │                                │
│  │                                         │                                │
│  │  Input:                                 │                                │
│  │    • All journalist segments            │                                │
│  │    • Weather snippet (if any)           │                                │
│  │                                         │                                │
│  │  AI Does:                               │                                │
│  │    • Writes professional opening        │                                │
│  │    • Adds smooth transitions            │                                │
│  │    • Inserts weather segment            │                                │
│  │    • Writes professional sign-off       │                                │
│  │    • Ensures consistent tone            │                                │
│  │    • Keeps under ~300 words (2 min)     │                                │
│  │                                         │                                │
│  │  Output: Final broadcast script (text)  │                                │
│  └────────────────┬────────────────────────┘                                │
│                   │                                                          │
│                   ▼                                                          │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 7: 🔊 TEXT-TO-SPEECH (TTS)       │                                │
│  │  (OpenAI tts-1 model)                  │                                │
│  │                                         │                                │
│  │  • Converts final script → MP3 audio   │                                │
│  │  • Voice: "nova" (clear, authoritative) │                                │
│  │  • Also generates per-segment audio     │                                │
│  │  • Saves files to /audio/ directory     │                                │
│  │                                         │                                │
│  │  Output:                                │                                │
│  │    broadcast_<id>_full.mp3              │                                │
│  │    broadcast_<id>_seg1.mp3              │                                │
│  │    broadcast_<id>_seg2.mp3 ...          │                                │
│  └────────────────┬────────────────────────┘                                │
│                   │                                                          │
│                   ▼                                                          │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 8: 💾 SAVE & RESPOND             │                                │
│  │                                         │                                │
│  │  • Update Broadcast record:             │                                │
│  │    status → "ready"                     │                                │
│  │    script → final text                  │                                │
│  │    audio_url → /audio/full.mp3          │                                │
│  │  • Save BroadcastSegments to DB         │                                │
│  │  • Return complete broadcast to frontend│                                │
│  └────────────────┬────────────────────────┘                                │
│                   │                                                          │
│                   ▼                                                          │
│  ┌─────────────────────────────────────────┐                                │
│  │  STEP 9: 🎧 FRONTEND PLAYBACK          │                                │
│  │                                         │                                │
│  │  • Display broadcast script             │                                │
│  │  • Audio player loads MP3               │                                │
│  │  • Play/pause/seek controls             │                                │
│  │  • Individual segment playback          │                                │
│  │  • Save to broadcast history            │                                │
│  └─────────────────────────────────────────┘                                │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## ⚙️ WORKFLOW 5: User Preferences Update

```
User clicks "Settings" tab
       │
       ▼
┌──────────────┐     ┌────────────────────┐     ┌────────────┐
│  Preferences │     │  PUT /api/users/   │     │  Database  │
│  Component   │────►│  :id/preferences   │────►│  Delete    │
│              │     │                    │     │  old prefs │
│  • Select    │     │  Body:             │     │  Create    │
│    categories│     │  {preferences:     │     │  new prefs │
│  • Adjust    │     │   [{category:      │     │            │
│    weights   │     │     "tech",        │     │            │
│  • Save      │     │     weight: 1.0}]} │     │            │
└──────────────┘     └────────────────────┘     └────────────┘
                                                       │
                              Next broadcast uses ◄────┘
                              new preferences
```

---

## 🏗️ Complete Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND                                  │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  React   │  │  Axios    │  │  HTML5   │  │  CSS3        │  │
│  │  18.x    │  │  HTTP     │  │  Audio   │  │  Dark Theme  │  │
│  │          │  │  Client   │  │  Player  │  │  Responsive  │  │
│  └──────────┘  └───────────┘  └──────────┘  └──────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                        BACKEND                                   │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Express  │  │ Sequelize │  │  JWT +   │  │  Vercel AI   │  │
│  │ 4.x     │  │ ORM       │  │  bcrypt  │  │  SDK (ai)    │  │
│  │          │  │           │  │  Auth    │  │              │  │
│  └──────────┘  └───────────┘  └──────────┘  └──────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                       AI SERVICES                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   OpenAI API                              │  │
│  │  ┌────────────┐  ┌───────────────┐  ┌─────────────────┐ │  │
│  │  │ GPT-4o-    │  │ text-embedding│  │  tts-1          │ │  │
│  │  │ mini       │  │ -3-small      │  │  Text-to-Speech │ │  │
│  │  │            │  │               │  │                 │ │  │
│  │  │ • Curator  │  │ • Article     │  │  • nova voice   │ │  │
│  │  │ • Journalist│  │   embeddings  │  │  • alloy voice  │ │  │
│  │  │ • Editor   │  │ • Search      │  │  • shimmer      │ │  │
│  │  │ • Summary  │  │   queries     │  │    voice        │ │  │
│  │  │ • RAG      │  │               │  │                 │ │  │
│  │  └────────────┘  └───────────────┘  └─────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                       DATABASE                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    SQLite                                  │  │
│  │  ┌────────┐ ┌──────────┐ ┌───────────────┐ ┌──────────┐ │  │
│  │  │ Users  │ │ Articles │ │ UserPreferences│ │Broadcasts│ │  │
│  │  │        │ │          │ │               │ │          │ │  │
│  │  │ id     │ │ id       │ │ user_id       │ │ user_id  │ │  │
│  │  │ name   │ │ title    │ │ category      │ │ title    │ │  │
│  │  │ email  │ │ content  │ │ weight        │ │ script   │ │  │
│  │  │ password│ │ embedding│ │               │ │ audio_url│ │  │
│  │  └────────┘ │ summary  │ └───────────────┘ │ status   │ │  │
│  │             │ category │                   └──────────┘ │  │
│  │             └──────────┘     ┌─────────────────────┐    │  │
│  │                              │ BroadcastSegments   │    │  │
│  │                              │ broadcast_id        │    │  │
│  │                              │ headline            │    │  │
│  │                              │ script_text         │    │  │
│  │                              │ audio_url           │    │  │
│  │                              │ voice               │    │  │
│  │                              └─────────────────────┘    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Database Entity Relationship

```
┌─────────────┐       ┌───────────────────┐
│   Users     │       │  UserPreferences  │
│─────────────│       │───────────────────│
│ id (PK)     │──┐    │ id (PK)           │
│ name        │  │    │ user_id (FK) ─────│──► Users.id
│ email       │  │    │ category          │
│ password    │  │    │ weight            │
│ created_at  │  │    └───────────────────┘
│ updated_at  │  │
└─────────────┘  │    ┌───────────────────┐
                 │    │   Broadcasts      │
                 │    │───────────────────│
                 ├───►│ id (PK)           │
                 │    │ user_id (FK) ─────│──► Users.id
                 │    │ title             │
                 │    │ script            │
                 │    │ audio_url         │
                 │    │ status            │
                 │    │ created_at        │
                 │    └───────┬───────────┘
                 │            │
                 │            │    ┌─────────────────────┐
                 │            │    │ BroadcastSegments   │
                 │            │    │─────────────────────│
                 │            └───►│ id (PK)             │
                 │                 │ broadcast_id (FK) ──│──► Broadcasts.id
                 │                 │ article_id (FK) ────│──► Articles.id
┌─────────────┐  │                 │ order               │
│  Articles   │  │                 │ headline            │
│─────────────│  │                 │ script_text         │
│ id (PK)     │──┘                 │ audio_url           │
│ title       │                    │ voice               │
│ content     │                    └─────────────────────┘
│ source      │
│ category    │
│ summary     │
│ embedding   │
│ published_at│
└─────────────┘
```

---

## 🌐 API Endpoints Map

```
/api
├── /auth
│   ├── POST   /signup          → Create new account + JWT
│   ├── POST   /login           → Authenticate + JWT
│   └── GET    /me              → Get current user (protected)
│
├── /users
│   ├── POST   /                → Create user
│   ├── GET    /                → List all users
│   ├── GET    /:id             → Get user + preferences
│   ├── POST   /:id/preferences → Set user preferences
│   └── PUT    /:id/preferences/:prefId → Update single preference
│
├── /articles
│   ├── GET    /                → List articles (paginated)
│   ├── GET    /:id             → Get single article
│   ├── POST   /ingest          → Ingest articles + embeddings
│   └── POST   /:id/embed       → Regenerate embedding
│
├── /summarize
│   └── POST   /                → AI text summarization
│
├── /stories
│   └── POST   /select          → AI story selection by interests
│
├── /search
│   ├── POST   /                → Semantic vector search
│   └── POST   /rag             → RAG-powered search + AI summary
│
├── /agents
│   ├── POST   /fact-check      → Fact verification tool
│   ├── POST   /fact-check/batch → Batch fact checking
│   ├── GET    /weather/:city   → Weather data tool
│   ├── POST   /weather         → Multi-city weather
│   └── POST   /pipeline        → Full newsroom pipeline
│
├── /broadcast
│   ├── POST   /generate        → Generate full broadcast
│   ├── GET    /                → List user's broadcasts
│   └── GET    /:id             → Get single broadcast
│
└── GET /health                 → Server health check
```

---

## 📱 Frontend Page Flow

```
┌───────────────────────────────────────────────────────┐
│                   APP LOADS                             │
│                      │                                  │
│                      ▼                                  │
│              Has JWT Token?                             │
│              /        \                                 │
│            YES         NO                               │
│            /             \                              │
│     Validate Token    Show Login Page                   │
│     via GET /auth/me   ┌──────────────┐                │
│        │               │  LOGIN       │                │
│     Valid?             │  ┌────────┐  │                │
│     / \               │  │Email   │  │                │
│   YES   NO            │  │Password│  │                │
│   │      │            │  │[Login] │  │                │
│   │   Clear token     │  └────────┘  │                │
│   │   Show Login      │  "Sign up" → │                │
│   │                   └──────┬───────┘                │
│   │                          │                         │
│   │                   ┌──────┴───────┐                │
│   │                   │  SIGNUP      │                │
│   │                   │  Step 1:     │                │
│   │                   │   Name       │                │
│   │                   │   Email      │                │
│   │                   │   Password   │                │
│   │                   │  Step 2:     │                │
│   │                   │   Interests  │                │
│   │                   │   [Sign Up]  │                │
│   │                   └──────┬───────┘                │
│   │                          │                         │
│   └──────────┬───────────────┘                         │
│              │                                          │
│              ▼                                          │
│     ┌────────────────────────────────────────┐         │
│     │           DASHBOARD                     │         │
│     │                                         │         │
│     │  ┌──────┐ ┌──────┐ ┌───────┐ ┌──────┐ │         │
│     │  │ 🎙️   │ │ 📰   │ │ 📚    │ │ ⚙️   │ │         │
│     │  │Broad-│ │News  │ │Hist- │ │Sett- │ │         │
│     │  │cast  │ │Feed  │ │ory   │ │ings  │ │         │
│     │  └──┬───┘ └──┬───┘ └──┬───┘ └──┬───┘ │         │
│     │     │        │        │        │      │         │
│     │     ▼        ▼        ▼        ▼      │         │
│     │  Generate  Browse   Past    Update    │         │
│     │  Broadcast Articles Broad-  Interest  │         │
│     │  + Play    + Search casts   Weights   │         │
│     │  Audio              + Replay          │         │
│     │                                        │         │
│     │  [Logout] ─────► Clear token ──► Login│         │
│     └────────────────────────────────────────┘         │
└───────────────────────────────────────────────────────┘
```

---

## ⏱️ Typical Broadcast Generation Timeline

```
Time (seconds)    Action
─────────────     ──────────────────────────────────────
  0.0s            User clicks "Generate My Broadcast"
  0.1s            Backend: Verify user, load preferences
  0.2s            Backend: Fetch 15 latest articles
  0.5s            📋 Curator Agent: Select top 5 stories
  1.5s            🔍 Fact-Checker: Verify flagged stories
  2.0s            ✍️ Journalist: Write segment 1
  3.0s            ✍️ Journalist: Write segment 2
  4.0s            ✍️ Journalist: Write segment 3
  5.0s            ✍️ Journalist: Write segment 4
  6.0s            ✍️ Journalist: Write segment 5
  6.5s            🌤️ Weather: Get weather data
  7.0s            🎙️ Editor: Assemble final broadcast
  8.0s            🔊 TTS: Generate full broadcast audio
 12.0s            🔊 TTS: Generate segment audios
 18.0s            💾 Save to database
 18.5s            ✅ Return broadcast to frontend
                  🎧 User can now listen!
```

---

## 🔐 Security Flow

```
Frontend                    Backend
   │                           │
   │  1. Login/Signup          │
   │  {email, password}        │
   │──────────────────────────►│
   │                           │  bcrypt.hash / bcrypt.compare
   │                           │  jwt.sign({id, email}, SECRET)
   │  2. {user, token}         │
   │◄──────────────────────────│
   │                           │
   │  Store token in           │
   │  localStorage             │
   │                           │
   │  3. API Request           │
   │  Authorization:           │
   │  Bearer <token>           │
   │──────────────────────────►│
   │                           │  jwt.verify(token, SECRET)
   │                           │  → {id, email}
   │  4. Response              │  → Find user by id
   │◄──────────────────────────│
```

---

*Document generated for the Personal News Anchor application.*
*Last updated: February 10, 2026*


