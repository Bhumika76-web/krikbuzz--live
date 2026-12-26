
# 🏏 Krikbuzz Live

### Every Ball. Every Moment.

A real-time, AI-powered cricket match centre featuring continuous
match simulation, live scorecards, interactive predictions,
competitive leaderboards, moderated fan conversations and
data-grounded cricket intelligence.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![WebSocket](https://img.shields.io/badge/WebSocket-Real--Time-8B5CF6)
![Gemini](https://img.shields.io/badge/Gemini-AI-4285F4?logo=google)
![Tests](https://img.shields.io/badge/Tests-46%20Passed-success)

## 🔗 Live Demo

| Resource | Link |
|---|---|
| Live Application | [Launch Krikbuzz Live](https://krikbuzz-live-bay-psi.vercel.app/) |
| Backend API | [API Health Check](https://krikbuzz-live-backend-onnd.onrender.com/api/health) |
| Source Code | [GitHub Repository](https://github.com/Bhumika76-web/krikbuzz--live) |

> The backend is hosted on Render's free tier. The first request
> after inactivity may take 50 seconds or longer.

---

## 📖 Project Overview

Krikbuzz Live is a full-stack cricket engagement platform built
for the Full Stack Developer Build challenge.

The platform combines a simulated T20 cricket match with real-time
WebSocket communication, persistent match history, fan predictions,
AI-assisted commentary and an intelligent question-answering system.

The primary engineering objectives are:

- Reliable real-time event delivery.
- Persistent and ordered ball-by-ball history.
- Secure authentication and role-based authorization.
- Fair prediction submission and scoring.
- Responsible AI integration grounded in stored match data.
- Responsive and accessible user experience.

The cricket matches are simulated and do not represent actual
live international cricket matches.

---

## ✨ Key Features

### 1. Authentication and Authorization

- Secure user registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Persistent login sessions.
- Fan and administrator roles.
- Server-side authorization for protected operations.
- Administrator-only manual delivery simulation.

### 2. Live Cricket Match Centre

- Automatic T20 cricket simulation.
- India versus Australia demonstration match.
- Ball-by-ball score updates.
- Runs, wickets, overs and run-rate calculation.
- Wide and no-ball handling.
- Batting and bowling scorecards.
- Chase targets and required run rate.
- Automatic innings transitions and match-cycle resets.
- Recent delivery indicators and match insights.

The simulator targets a delivery interval of 2.5 seconds
while the backend is running and the database is available.

### 3. Real-Time WebSocket Communication

- Native WebSocket communication.
- Monotonically increasing delivery sequence numbers.
- Persistent ball history in PostgreSQL.
- Historical replay using the client's last received sequence.
- Replay buffering to preserve event ordering.
- Automatic client reconnection.
- Duplicate and sequence-gap detection.
- WebSocket heartbeat and connection cleanup.
- Real-time leaderboard, chat and commentary events.

### 4. Predictions and Leaderboard

Fans can predict the total runs scored in an upcoming over.

| Prediction Bucket | Runs |
|---|---|
| 0-5 | Zero to five runs |
| 6-10 | Six to ten runs |
| 11+ | Eleven or more runs |

Scoring rules:

| Prediction Result | Points |
|---|---:|
| Correct bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect non-adjacent bucket | 0 |

Additional safeguards:

- One prediction per fan per over.
- Predictions lock when an over starts.
- Server-side validation.
- Transaction-based prediction settlement.
- Persistent cumulative leaderboard.
- Automatic leaderboard updates.

### 5. AI-Moderated Live Chat

- Real-time fan conversations.
- Persistent chat history.
- Gemini-powered content moderation.
- Rejection of abusive and harmful messages.
- Rate limiting of five messages per ten seconds per user.
- Fail-closed moderation when the AI service is unavailable.
- Live message broadcasting across connected clients.

### 6. Ask AI — Cricket Intelligence

Users can ask natural-language questions about the simulated match.

Example questions:

- What is the current score?
- Who is the top batter?
- What is the current run rate?
- How many runs are required to win?
- What happened in the last over?
- Summarize the current innings.

Gemini classifies the question into a supported intent.
The backend constructs the answer using stored match statistics.

This approach reduces hallucination risk by ensuring that
numerical answers originate from database-backed facts.

Unsupported questions receive an explicit unavailable-information
response rather than fabricated statistics.

### 7. AI-Assisted Commentary

- Immediate factual commentary for every stored delivery.
- Asynchronous Gemini-assisted commentary processing.
- Persistent commentary processing status.
- Batch processing to reduce API requests.
- Controlled commentary styles based on actual delivery outcomes.
- Retry backoff for temporary AI service failures.
- Live commentary enhancement events.

The AI worker operates independently of the live delivery
broadcast path, preventing Gemini response times from blocking
score updates.

AI enhancement is subject to external API availability and
free-tier quotas.

### 8. Responsive User Interface

- Responsive desktop and mobile layouts.
- Live score dashboard.
- Commentary timeline.
- Batting and bowling scorecards.
- Prediction interface.
- Live leaderboard.
- Fan chat.
- Ask AI assistant.
- Administrator controls.
- Loading, empty and error states.
- Connection-status indicators.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Neon |
| Real-Time Communication | Native WebSocket, ws |
| Authentication | JWT, bcryptjs |
| Artificial Intelligence | Google Gemini API |
| Automated Testing | Vitest, Supertest |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    U[Fans and Administrators]
    F[React Frontend - Vercel]
    A[Express REST API - Render]
    W[WebSocket Server]
    S[Cricket Simulation Engine]
    P[Prediction and Leaderboard Service]
    C[Chat Service]
    Q[Ask AI Service]
    B[Asynchronous Commentary Worker]
    D[(Neon PostgreSQL)]
    G[Google Gemini API]

    U --> F
    F -->|HTTPS| A
    F <-->|WSS| W
    A --> D
    A --> P
    A --> C
    A --> Q
    A --> S
    S --> D
    S --> P
    S --> W
    P --> D
    P --> W
    C --> G
    C --> D
    C --> W
    Q --> G
    Q --> D
    B --> D
    B --> G
    B --> W
```

PostgreSQL acts as the persistent source of truth.
Committed match events are broadcast to connected clients,
while historical events remain available for replay.

Detailed architecture and engineering trade-offs are
documented in `ARCHITECTURE.md`.

---

## 📁 Project Structure

```text
krikbuzz-live/
│
├── backend/
│   ├── database/
│   │   └── schema.sql
│   ├── scripts/
│   │   └── loadTest.js
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── app.js
│   │   ├── db.js
│   │   ├── initDb.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── docs/
│   ├── load-test-results.md
│   └── production-test-results.md
│
├── .gitignore
└── README.md
```

---

## 🚀 Local Installation

### Prerequisites

- Node.js 22.x, using the latest available patch release.
- npm.
- Git.
- A PostgreSQL database.
- A Google Gemini API key.

### Step 1: Clone the repository

```bash
git clone https://github.com/Bhumika76-web/krikbuzz--live.git
cd krikbuzz--live
```

### Step 2: Install backend dependencies

```bash
cd backend
npm ci
```

Create a `.env` file using `.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
TRUST_PROXY=0
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Keep all credentials private. Never commit the `.env` file.

### Step 3: Initialize the database

```bash
node src/initDb.js
```

The database initialization script creates the required tables,
indexes and demonstration match.

### Step 4: Start the backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok"
}
```

### Step 5: Configure the frontend

Open another terminal from the repository root.

```bash
cd frontend
npm ci
```

Create a frontend `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000/ws
```

### Step 6: Start the frontend

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

Use a separate development database when running a local simulator.
Do not run multiple simulator instances against the production
database.

---

## 🔌 API Reference

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/health | Public |
| POST | /api/auth/signup | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Authenticated |

### Match Centre

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/matches | Public |
| GET | /api/matches/:id/balls?since=0 | Public |
| POST | /api/matches/:id/simulate | Admin |

### Predictions

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/matches/:id/predictions | Fan |
| GET | /api/matches/:id/leaderboard | Public |

### Live Chat

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/matches/:id/chat | Public |
| POST | /api/matches/:id/chat | Authenticated |

### Artificial Intelligence

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/matches/:id/ask | Public, rate-limited |

Protected requests require:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### WebSocket Endpoint

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

Production:

```text
wss://krikbuzz-live-backend-onnd.onrender.com/ws?matchId=demo&since=0
```

Supported event types:

- `ball`
- `leaderboard`
- `chat`
- `commentary`

The `since` parameter specifies the last delivery sequence
received by the client.

On reconnection, the server replays subsequent stored deliveries
before continuing live event delivery.

---

## 🗄️ Database Design

| Table | Responsibility |
|---|---|
| users | User accounts, password hashes and roles |
| matches | Current match state and sequence counters |
| balls | Persistent delivery history and commentary |
| predictions | Fan predictions and awarded points |
| chat_messages | Moderated fan conversations |

Database integrity is maintained through primary keys,
foreign keys, unique constraints, validation constraints,
indexes and transactional operations.

Match-row locking protects critical match updates and
prediction submission against conflicting operations.

---

## 🔒 Security and Reliability

- bcrypt password hashing.
- JWT authentication.
- Server-side role validation.
- Parameterized SQL queries.
- Restricted production CORS configuration.
- Helmet security middleware.
- Authentication and AI endpoint rate limiting.
- Chat message rate limiting.
- Request validation.
- AI moderation before chat persistence.
- Environment-based secret management.
- Database transactions.
- WebSocket reconnection and replay.
- Heartbeat-based connection cleanup.
- Backpressure protection for slow WebSocket clients.
- AI failure isolation from the live scoring pipeline.

---

## 🧪 Testing and Performance

### Automated Backend Testing

```bash
cd backend
npm test
```

| Test Category | Passed |
|---|---:|
| Authentication | 8 |
| Predictions | 15 |
| Chat | 7 |
| AI Services | 16 |
| **Total** | **46** |

### Frontend Validation

```bash
cd frontend
npm run lint
npm run build
```

Both frontend linting and production build checks passed
during development.

### Production Functionality Testing

All 27 manually executed production functionality checks passed.

Coverage includes authentication, authorization, live scores,
predictions, chat moderation, AI responses, mobile layout,
reconnection and historical replay.

### Production WebSocket Load Testing

The production retest used 50 concurrent WebSocket clients.

| Metric | Observed Result |
|---|---:|
| Connected clients | 50/50 |
| Historical replay deliveries | 9/9 |
| Live broadcast deliveries | 13/13 |
| Successful ball receptions | 1,100 |
| Maximum steady-state arrival spread | 77 ms |
| Average steady-state arrival spread | 28.08 ms |
| P95 steady-state arrival spread | 77 ms |
| Estimated P95 delivery latency | 747 ms |
| Missing deliveries | 0 |
| Duplicate deliveries | 0 |
| Sequence gaps | 0 |
| Connection errors | 0 |
| Unexpected closures | 0 |

The initial production test exceeded the one-second
arrival-spread threshold during connection startup.

The connection-aware retest separated connection establishment,
historical replay and steady-state broadcasting.

Both replay and steady-state broadcast checks passed.

Arrival spread measures the difference between the earliest
and latest client reception times. Estimated delivery latency
depends on database timestamps and client clock synchronization.

These results do not establish maximum absolute end-to-end
latency or large-scale production capacity.

### Reproduce the Load Test

With the backend running:

```bash
cd backend
node scripts/loadTest.js
```

Production testing using PowerShell:

```powershell
$env:LOAD_TEST_API_URL = "https://krikbuzz-live-backend-onnd.onrender.com/api"
$env:LOAD_TEST_WS_URL = "wss://krikbuzz-live-backend-onnd.onrender.com/ws"

node scripts/loadTest.js
```

Detailed evidence:

- [Load Test Results](docs/load-test-results.md)
- [Production Functionality Test Report](docs/production-test-results.md)

---

## 👤 Demo Credentials

### Fan Account

| Field | Value |
|---|---|
| Email | fan@example.com |
| Password | FanTest@123 |
| Role | Fan |

New fan accounts can also be created through the signup page.

Administrator evaluation credentials are provided privately
through the submission channel rather than exposing privileged
credentials in a public repository.

---

## ☁️ Deployment

| Component | Hosting Provider |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |
| AI Services | Google Gemini API |

The application is deployed using free-tier infrastructure.

Production environment variables are configured through
the hosting dashboards and are not committed to GitHub.

The backend initializes the WebSocket server and starts
the demonstration simulator when the application starts.

---

## ⚠️ Known Limitations

- Render free instances may suspend during inactivity.
- Continuous simulation during backend suspension is not guaranteed.
- Neon compute and storage allowances constrain continuous operation.
- Gemini free-tier quotas may temporarily limit AI functionality.
- Factual commentary remains available when AI enhancement is delayed.
- AI enhancement for every delivery is not guaranteed under quota limits.
- Current deployment uses a single backend instance.
- Redis-based multi-instance broadcasting is not implemented.
- The simulation uses simplified cricket rules and is not a
  complete professional cricket rules engine.
- Performance testing covers short-duration, single-location,
  50-client workloads rather than sustained large-scale traffic.

Uninterrupted availability throughout the evaluation period
cannot be guaranteed on the current free infrastructure.

---

## 📈 Future Improvements

- Redis Pub/Sub for horizontally scaled WebSocket servers.
- Dedicated simulation worker.
- Persistent AI quota management.
- Production-grade always-on infrastructure.
- Long-duration and geographically distributed load testing.
- AI-generated innings highlights.
- Progressive Web App support.
- Push notifications for important match events.
- Voice-based cricket questions.
- More comprehensive cricket simulation rules.

---


## 🤖 AI-Assisted Development

AI tools were used during development for architectural
planning, implementation assistance, debugging, testing,
documentation and technical explanation.

Implementation decisions were reviewed through iterative
development, automated tests and manual production verification.

Gemini is also integrated as a runtime application feature
for question classification, chat moderation and commentary
style selection.

A detailed development AI usage log is maintained separately.


## 📚 Project Documentation

- [System Architecture](ARCHITECTURE.md)
- [AI Usage and Development Transparency](AI_USAGE.md)
- [Load Testing Report](docs/load-test-results.md)
- [Production Functionality Report](docs/production-test-results.md)

---

## 👩‍💻 Developer

**Bhumika Rajput**

B.Tech — Computer Science and Engineering

Uttaranchal University, Dehradun

GitHub: [Bhumika76-web](https://github.com/Bhumika76-web)

Built for the Full Stack Developer Build Challenge — December 2026.

---

### Krikbuzz Live — Every Ball. Every Moment.

