
# Krikbuzz Live — System Architecture

**Author:** Bhumika Rajput  
**Project:** Full Stack Developer Build Challenge  
**Version:** 1.0  
**Date:** December 2026

---

## 1. Architecture Overview

Krikbuzz Live is a real-time, AI-integrated cricket engagement
platform designed around a modular client-server architecture.

The system combines REST APIs for request-response operations,
WebSockets for real-time event delivery, PostgreSQL for persistent
storage and Gemini AI for intelligent application features.

### Design Objectives

- Low-latency real-time communication.
- Reliable and ordered delivery of cricket events.
- Persistent application state.
- Secure authentication and authorization.
- Consistent prediction submission and scoring.
- Data-grounded AI responses.
- Isolation of external AI failures.
- Responsive user experience.
- Maintainable and modular implementation.

---

## 2. High-Level System Architecture

```mermaid
flowchart TB
    U[Fans and Administrators]

    subgraph Client["Presentation Layer - Vercel"]
        UI[React and Tailwind CSS]
        AUTH[Authentication Context]
        HOOK[Live Match Hook]
        AX[Axios API Client]
    end

    subgraph Server["Application Layer - Render"]
        API[Express REST API]
        MW[Authentication and Validation]
        WS[WebSocket Server]
        SIM[Cricket Simulator]
        MATCH[Match Service]
        PRED[Prediction Service]
        CHAT[Chat Service]
        ASK[Ask AI Service]
        WORKER[Commentary Worker]
        STATS[Statistics Service]
    end

    subgraph Data["Persistence Layer"]
        DB[(Neon PostgreSQL)]
    end

    subgraph External["External AI Layer"]
        AI[Google Gemini API]
    end

    U --> UI
    UI --> AUTH
    UI --> AX
    UI --> HOOK
    AX -->|HTTPS| API
    HOOK <-->|WSS| WS

    API --> MW
    MW --> MATCH
    MW --> PRED
    MW --> CHAT
    MW --> ASK

    SIM --> MATCH
    MATCH --> DB
    MATCH --> PRED
    MATCH --> WS
    PRED --> DB
    PRED --> WS
    CHAT --> AI
    CHAT --> DB
    CHAT --> WS
    ASK --> AI
    ASK --> STATS
    STATS --> DB
    WORKER --> DB
    WORKER --> AI
    WORKER --> WS
```

### Architectural Style

The application uses a modular monolith rather than
independently deployed microservices.

The backend runs as a single Node.js application, with
separate controllers, routes, middleware and service modules.

This reduces deployment complexity while maintaining
separation of responsibilities.

---

## 3. Technology Selection and Trade-offs

| Technology | Reason for Selection | Trade-off |
|---|---|---|
| React | Reusable UI components and state-driven rendering | Requires careful state management |
| Vite | Fast development and optimized builds | Separate frontend build configuration |
| Tailwind CSS | Consistent responsive styling | Utility-heavy markup |
| Express | Lightweight and flexible REST API development | Middleware and validation require explicit configuration |
| PostgreSQL | ACID transactions and relational integrity | Requires database connectivity and compute resources |
| Native WebSocket | Bidirectional low-overhead communication | Reconnection and replay must be implemented explicitly |
| JWT | Stateless authentication tokens | Token revocation requires additional mechanisms |
| bcrypt | Adaptive password hashing | Computational cost during authentication |
| Gemini | Natural-language understanding and moderation | External latency, availability and quotas |
| Modular monolith | Simple deployment and debugging | Limited independent service scaling |

---

## 4. Backend Architecture

```mermaid
flowchart TD
    R[Incoming HTTP Request]
    M[Express Middleware]
    RT[Route Handler]
    C[Controller]
    S[Service Layer]
    DB[(PostgreSQL)]
    E[Match Event Emitter]
    W[WebSocket Server]

    R --> M
    M --> RT
    RT --> C
    C --> S
    S --> DB
    DB --> S
    S --> C
    C --> RES[HTTP Response]
    S --> E
    E --> W
```

### Controllers

Controllers receive HTTP requests, validate request
parameters where appropriate, invoke service functions
and return structured HTTP responses.

### Services

Services implement the main application logic:

- Cricket simulation.
- Match state updates.
- Prediction validation and settlement.
- Leaderboard calculation.
- Chat moderation and persistence.
- Match statistics.
- AI question classification.
- Asynchronous commentary enhancement.

### Middleware

Middleware handles cross-cutting responsibilities:

- Authentication.
- Role-based authorization.
- Request parsing.
- CORS.
- Security headers.
- Endpoint rate limiting.

### Database Layer

The PostgreSQL connection pool provides reusable
database connections.

Parameterized SQL queries prevent user input from
being interpreted as executable SQL.

---

## 5. Database Architecture

```mermaid
erDiagram
    USERS ||--o{ PREDICTIONS : submits
    USERS ||--o{ CHAT_MESSAGES : sends
    MATCHES ||--o{ BALLS : contains
    MATCHES ||--o{ PREDICTIONS : receives
    MATCHES ||--o{ CHAT_MESSAGES : hosts

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role
        timestamp created_at
    }

    MATCHES {
        string id PK
        string team_a
        string team_b
        string status
        int match_cycle
        int innings
        int runs
        int wickets
        int legal_balls
        int current_seq
        int first_innings_score
        int striker_index
        int non_striker_index
        int next_batter_index
        string result
    }

    BALLS {
        bigint id PK
        string match_id FK
        int seq
        int match_cycle
        int innings
        int over_number
        int ball_number
        string batsman
        string bowler
        int runs
        int extras
        string extra_type
        boolean is_wicket
        boolean is_legal
        string commentary
        string ai_commentary
        string ai_commentary_status
        int score_after
        int wickets_after
        int legal_balls_after
        timestamp created_at
    }

    PREDICTIONS {
        bigint id PK
        int user_id FK
        string match_id FK
        int match_cycle
        int innings
        int over_number
        string bucket
        int points
        boolean scored
        timestamp created_at
    }

    CHAT_MESSAGES {
        bigint id PK
        int user_id FK
        string match_id FK
        string text
        timestamp created_at
    }
```

### Data Integrity

Important database constraints include:

- Unique user email addresses.
- Valid user roles.
- Valid prediction buckets.
- Foreign-key relationships.
- Unique delivery sequence per match.
- Unique prediction per user, match, cycle, innings and over.

The combination of match cycle and innings prevents
predictions from different simulated matches from conflicting.

### Indexing

Indexes support frequently executed operations:

- Ball history retrieval by match and sequence.
- Prediction lookup by match, cycle, innings and over.
- Chat history retrieval.
- Pending AI commentary lookup.
- Over-level statistics.

The database is the persistent source of truth for
match state, predictions, users and chat history.

---

## 6. Cricket Simulation Engine

The simulator generates weighted random delivery outcomes
at a target interval of 2.5 seconds.

Supported outcomes include:

- Dot ball.
- Single, double and triple.
- Four and six.
- Wicket.
- Wide.
- No-ball.

### Score Calculation

Total runs:

    total_runs = previous_runs + batting_runs + extras

Legal delivery count:

    legal_balls = previous_legal_balls + 1

The legal delivery count is incremented only when
the delivery is legal.

Overs notation:

    completed_overs = floor(legal_balls / 6)
    remaining_balls = legal_balls % 6

For example, 23 legal deliveries represent 3.5 overs,
not 3.5 decimal overs.

Current run rate:

    CRR = total_runs * 6 / legal_balls

Required run rate:

    RRR = runs_required * 6 / balls_remaining

Zero-denominator conditions are handled separately.

### Match Lifecycle

```mermaid
stateDiagram-v2
    [*] --> FirstInnings
    FirstInnings --> SecondInnings: 120 legal balls or 10 wickets
    SecondInnings --> Completed: Target reached or innings ends
    Completed --> FirstInnings: Start next match cycle
```

The first innings establishes the chase target.

The second innings ends when the target is achieved,
all wickets are lost or the legal delivery limit is reached.

The next simulation cycle resets match-specific state
while preserving the monotonically increasing sequence.

The simulator uses simplified cricket rules rather than
a complete implementation of professional cricket regulations.

---

## 7. Transactional Delivery Processing

```mermaid
sequenceDiagram
    participant T as Simulator
    participant S as Match Service
    participant D as PostgreSQL
    participant W as WebSocket Server
    participant C as Connected Clients

    T->>S: Generate next delivery
    S->>D: BEGIN transaction
    S->>D: SELECT match FOR UPDATE
    D-->>S: Locked current match state
    S->>S: Calculate delivery and next state
    S->>D: INSERT ball with next sequence
    S->>D: UPDATE match state
    opt Over or innings completed
        S->>D: Settle applicable predictions
    end
    S->>D: COMMIT
    S->>W: Emit committed ball event
    W-->>C: Broadcast delivery
```

### Why Database Transactions?

A delivery changes multiple related records.

Without a transaction, the ball history could be updated
while the match score remains unchanged, or vice versa.

Transactions ensure that the delivery and corresponding
match-state changes succeed or fail together.

### Concurrency Control

The application uses:

1. A per-match in-process promise queue.
2. PostgreSQL row-level locking using SELECT FOR UPDATE.
3. Unique delivery sequence constraints.

The promise queue serializes simulation requests within
the current backend instance.

Database locking protects concurrent updates to the
same match row.

The unique constraint prevents duplicate stored sequences.

### Commit Before Broadcast

Events are emitted only after the database transaction
has successfully committed.

This prevents clients from receiving a delivery that
was subsequently rolled back.

A crash between database commit and event emission
can still interrupt immediate broadcasting.

The persistent delivery history supports recovery
through replay after reconnection.

A transactional outbox would strengthen this guarantee
in a larger distributed deployment.

---

## 8. WebSocket Architecture and Replay

### Connection Endpoint

    /ws?matchId=demo&since=120

The client supplies the match identifier and its
last successfully received delivery sequence.

### Replay Workflow

```mermaid
sequenceDiagram
    participant C as React Client
    participant W as WebSocket Server
    participant D as PostgreSQL
    participant S as Simulator

    C->>W: Connect with since=120
    W->>W: Mark client as replaying
    W->>D: Fetch deliveries after sequence 120
    S->>W: New committed delivery
    W->>W: Buffer incoming live delivery
    D-->>W: Ordered historical deliveries
    W-->>C: Replay historical deliveries
    W->>W: Sort and flush pending deliveries
    W-->>C: Send remaining buffered deliveries
    W->>W: Switch to live delivery mode
    S->>W: Next committed delivery
    W-->>C: Broadcast live delivery
```

### Ordering and Duplicate Prevention

Every stored delivery has a monotonically increasing
sequence number.

The server tracks the last sequence sent to each client.

The frontend tracks the last sequence received.

If a client detects an unexpected sequence gap,
it reconnects using its last known sequence.

This provides application-level recovery over a
WebSocket transport.

### Reliability Mechanisms

- Automatic reconnect with exponential backoff.
- Ordered database replay.
- Pending-event buffering during replay.
- Duplicate sequence rejection.
- Heartbeat-based connection cleanup.
- Bounded pending buffers.
- Backpressure checks for slow clients.

The system does not claim exactly-once network delivery.

Instead, persistent sequences and duplicate filtering
support effectively-once application processing under
the tested reconnection scenarios.

---

## 9. Prediction Architecture

```mermaid
flowchart TD
    A[Fan submits prediction]
    B[Validate authentication and role]
    C[Validate innings, over and bucket]
    D[Begin transaction and lock match]
    E{Has target over started?}
    F[Reject locked prediction]
    G{Existing prediction?}
    H[Reject duplicate]
    I[Store prediction]
    J[Commit transaction]
    K[Over completes]
    L[Calculate total over runs]
    M[Determine actual bucket]
    N[Award points]
    O[Update leaderboard]
    P[Broadcast leaderboard event]

    A --> B --> C --> D --> E
    E -->|Yes| F
    E -->|No| G
    G -->|Yes| H
    G -->|No| I --> J
    J -.-> K
    K --> L --> M --> N --> O --> P
```

### Prediction Rules

A fan predicts the total runs in an upcoming over.

Available buckets:

- 0-5 runs.
- 6-10 runs.
- 11 or more runs.

The prediction becomes unavailable when the first
delivery of that over is recorded, including an illegal
delivery such as a wide or no-ball.

### Scoring Algorithm

The buckets are assigned ordered indices:

    0-5  -> 0
    6-10 -> 1
    11+  -> 2

Calculate:

    difference = absolute(predicted_index - actual_index)

Award:

    difference == 0: 10 points
    difference == 1: 3 points
    otherwise:       0 points

Predictions are settled within the match transaction
when the applicable over or innings completes.

The leaderboard aggregates points from stored predictions.

### Race Condition Prevention

Both prediction submission and delivery simulation
lock the same match row.

This prevents a prediction from being accepted using
stale match state while the target over is starting.

Database uniqueness constraints provide an additional
safeguard against duplicate predictions.

---

## 10. Authentication and Authorization

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant D as PostgreSQL

    U->>F: Enter login credentials
    F->>A: POST /api/auth/login
    A->>D: Find user by email
    D-->>A: User and password hash
    A->>A: Verify bcrypt password
    A->>A: Sign JWT
    A-->>F: Token and safe user data
    F->>F: Store token and user state
    F->>A: Protected request with Bearer token
    A->>A: Verify token
    A->>D: Retrieve current user role
    D-->>A: Current user information
    A-->>F: Authorized response
```

### Authentication

- Passwords are hashed using bcrypt.
- Plaintext passwords are not stored.
- JWTs are signed using an environment-based secret.
- Tokens expire according to configured expiry.
- Protected requests include a Bearer token.

### Authorization

New public registrations receive the fan role.

Administrative privileges are not assigned from
untrusted signup input.

Protected operations verify the authenticated user's
current database role.

The simulate endpoint requires administrator access.

### Security Trade-off

The frontend stores its authentication token in
localStorage for implementation simplicity.

This makes protection against cross-site scripting
particularly important.

A future production version could use HttpOnly,
Secure cookies with appropriate CSRF protections
and a token-revocation strategy.

---

## 11. AI-Moderated Chat

```mermaid
flowchart TD
    A[Authenticated chat request]
    B[Validate message]
    C[Apply per-user rate limit]
    D[Gemini moderation]
    E{Moderation result}
    F[Reject with HTTP 422]
    G[Return HTTP 503]
    H[Persist approved message]
    I[Broadcast chat event]
    J[Return successful response]

    A --> B --> C --> D --> E
    E -->|Blocked| F
    E -->|Unavailable| G
    E -->|Allowed| H --> I --> J
```

The moderation service classifies submitted text
as allowed or blocked.

The application rejects abusive content before
persisting or broadcasting it.

Rate limiting allows a maximum of five chat messages
per ten-second window per user.

When the moderation provider is unavailable,
the application fails closed rather than publishing
unmoderated content.

### Trade-offs

AI moderation can produce false positives and
false negatives.

The current rate limiter is maintained in process
memory and is suitable for the single-instance
deployment.

A distributed deployment would require shared
rate-limit state, such as Redis.

---

## 12. Data-Grounded Ask AI Architecture

```mermaid
flowchart TD
    Q[User question]
    V[Validate input]
    G[Gemini intent classification]
    I{Supported intent?}
    D[Read consistent match statistics]
    A[Deterministic answer builder]
    R[Return factual answer]
    U[Return unavailable-information response]
    E[Return temporary service error]

    Q --> V --> G
    G --> I
    G -->|Provider failure| E
    I -->|Yes| D --> A --> R
    I -->|No| U
```

### Grounding Strategy

Gemini is used to understand the question and
classify it into a supported intent.

The backend obtains relevant statistics from
PostgreSQL and constructs the numerical answer.

Supported categories include:

- Current score.
- Current run rate.
- Chase requirements.
- Top batter.
- Top bowler.
- Player statistics.
- Over statistics.
- Recent deliveries.
- Boundaries and wickets.
- Match result.
- Innings summary.

### Why Not Let Gemini Generate All Statistics?

A language model may generate plausible but
incorrect numerical information.

Separating language understanding from numerical
answer construction reduces this risk.

The statistics service uses a consistent database
snapshot for related match queries.

Unsupported or unavailable information is explicitly
refused rather than invented.

This is structured database grounding, not a
vector-database retrieval system.

Intent classification may still be incorrect,
so the approach reduces but does not eliminate
all AI-related errors.

---

## 13. Asynchronous AI Commentary

```mermaid
flowchart LR
    S[Cricket Simulator]
    D[(Stored Ball and Factual Commentary)]
    W[WebSocket Broadcast]
    C[Live Client]
    B[Pending Commentary Worker]
    G[Gemini Style Selection]
    R[Deterministic Commentary Renderer]
    E[Commentary Enhancement Event]

    S --> D
    S --> W --> C
    D --> B --> G --> R
    R --> D
    R --> E --> W
```

### Immediate Delivery Path

Each ball receives factual commentary based on
its actual stored outcome.

The delivery is persisted and broadcast without
waiting for an AI response.

### Background Enhancement Path

The commentary worker reads pending deliveries
from PostgreSQL in batches.

Gemini selects appropriate commentary styles
from a controlled set of choices.

The backend renders the selected style using
actual player names, runs, extras and score data.

Generated commentary and processing status
are persisted.

An enhancement event updates connected clients.

### Failure Handling

Temporary AI failures trigger retry backoff.

Pending work remains stored across server restarts.

Factual commentary remains available even when
AI enhancement is delayed or unavailable.

### Known Limitation

The free Gemini allowance cannot sustain continuous
AI enhancement for every simulated delivery at
the current simulation rate.

A persistent AI quota manager is a proposed
future improvement, not an implemented feature.

---

## 14. Frontend Architecture

```mermaid
flowchart TD
    APP[React Application]
    ROUTER[React Router]
    AUTH[Auth Provider]
    DASH[Dashboard]
    LOGIN[Login Page]
    SIGNUP[Signup Page]
    HOOK[useLiveMatch Hook]
    API[Axios API Service]
    SCORE[Live Scorecard]
    COM[Commentary]
    CARD[Batting and Bowling Scorecard]
    PRED[Prediction Panel]
    LEAD[Leaderboard]
    CHAT[Live Chat]
    ASK[Ask AI]
    ADMIN[Admin Controls]
    INSIGHT[Match Insights]

    APP --> AUTH
    APP --> ROUTER
    ROUTER --> DASH
    ROUTER --> LOGIN
    ROUTER --> SIGNUP
    AUTH --> API
    DASH --> HOOK
    HOOK --> API
    DASH --> SCORE
    DASH --> COM
    DASH --> CARD
    DASH --> PRED
    DASH --> LEAD
    DASH --> CHAT
    DASH --> ASK
    DASH --> ADMIN
    DASH --> INSIGHT
```

### State Management

Authentication state is maintained using React Context.

Live match state is maintained through a dedicated
custom hook.

Feature-specific state remains inside the relevant
React components.

This avoids introducing a larger global state
management library for the current application scope.

### Frontend Reliability

- Loading states.
- Empty states.
- Error feedback.
- Connection status indicators.
- Automatic reconnection.
- Responsive layouts.
- Bounded in-memory delivery history.

The database retains the full stored delivery history,
while the frontend keeps a limited recent history
to control memory usage.

---

## 15. Deployment Architecture

```mermaid
flowchart LR
    USER[Browser]
    V[Vercel Frontend]
    R[Render Node.js Backend]
    N[(Neon PostgreSQL)]
    G[Gemini API]
    GH[GitHub Repository]

    GH -->|Frontend Deployment| V
    GH -->|Backend Deployment| R
    USER -->|HTTPS| V
    USER <-->|HTTPS and WSS| R
    R <-->|PostgreSQL over TLS| N
    R <-->|HTTPS| G
```

### Deployment Components

Frontend:
https://krikbuzz-live-bay-psi.vercel.app/

Backend:
https://krikbuzz-live-backend-onnd.onrender.com

Database:
Neon PostgreSQL, AWS Singapore.

AI Provider:
Google Gemini API.

### Configuration

Environment variables store:

- Database connection string.
- JWT signing secret.
- Allowed frontend origin.
- Gemini API key.
- Gemini model configuration.

Secrets are excluded from the public Git repository.

### Availability Trade-offs

The deployment uses free-tier infrastructure.

Render may suspend the backend during inactivity.

Neon imposes compute and storage allowances.

Gemini imposes request and token quotas.

Consequently, uninterrupted simulation and
continuous AI availability cannot be guaranteed
throughout the evaluation period.

---

## 16. Testing and Performance Evidence

### Automated Testing

| Category | Tests Passed |
|---|---:|
| Authentication | 8 |
| Predictions | 15 |
| Chat | 7 |
| AI Services | 16 |
| Total | 46 |

### Production Verification

All 27 reported manual production functionality
checks passed.

### Production Load Testing

| Metric | Result |
|---|---:|
| Concurrent clients | 50 |
| Historical replay deliveries | 9 |
| Steady-state live deliveries | 13 |
| Total verified receptions | 1100 |
| Maximum steady-state arrival spread | 77 ms |
| Average steady-state arrival spread | 28.08 ms |
| Estimated P95 delivery latency | 747 ms |
| Missing deliveries | 0 |
| Duplicate deliveries | 0 |
| Sequence gaps | 0 |
| Connection errors | 0 |

The initial test included connection startup and
recorded a maximum spread of 3167 ms.

The improved methodology separated connection
establishment, replay and steady-state broadcasting.

Both replay and steady-state checks passed
during the production retest.

These results represent short-duration testing
from a single client location.

Arrival spread is not equivalent to absolute
server-to-client delivery latency.

Maximum absolute end-to-end latency below one
second has not been established.

Detailed evidence:

- docs/load-test-results.md
- docs/production-test-results.md

---

## 17. Scaling to 100,000 Concurrent Users

The current architecture is designed for the
challenge demonstration and tested 50-client workload.

Supporting 100,000 concurrent connections would
require substantial infrastructure changes.

### Proposed Distributed Architecture

```mermaid
flowchart TD
    U[100000 Concurrent Users]
    CDN[CDN and Frontend Hosting]
    LB[Load Balancer]
    A[WebSocket and API Instance A]
    B[WebSocket and API Instance B]
    C[Additional Instances]
    REDIS[Redis Pub/Sub and Shared Rate Limits]
    WORKER[Dedicated Simulation Worker]
    OUTBOX[Transactional Outbox Publisher]
    DB[(PostgreSQL Primary)]
    READ[(Read Replicas)]
    AIW[Dedicated AI Workers]
    GEMINI[AI Provider]

    U --> CDN
    U --> LB
    LB --> A
    LB --> B
    LB --> C
    A <--> REDIS
    B <--> REDIS
    C <--> REDIS
    WORKER --> DB
    DB --> OUTBOX
    OUTBOX --> REDIS
    DB --> READ
    A --> READ
    B --> READ
    C --> READ
    A --> DB
    B --> DB
    C --> DB
    AIW --> DB
    AIW --> GEMINI
    AIW --> REDIS
```

### Proposed Improvements

1. Horizontally scale WebSocket and API instances.

2. Introduce Redis Pub/Sub for distributing committed
   match events across instances.

3. Move simulation into a dedicated worker with
   single-writer coordination per match.

4. Introduce a transactional outbox to improve
   reliability between database commits and publication.

5. Retain persistent delivery history for reconnect
   recovery because Redis Pub/Sub is not durable.

6. Use shared rate limits across application instances.

7. Introduce caching for frequently accessed match
   snapshots and leaderboards.

8. Use connection pooling and read replicas where
   consistency requirements permit.

9. Separate AI workers from the live scoring pipeline.

10. Add observability, distributed tracing, alerting
    and long-duration load testing.

### Approximate Traffic Calculation

Assuming one delivery every 2.5 seconds:

    events_per_second = 1 / 2.5 = 0.4

For 100,000 clients:

    client_deliveries_per_second = 100000 * 0.4
                                = 40000

Assuming a 1 KB serialized delivery:

    estimated_payload_bandwidth = 40 MB/s
                                = 320 Mbps

This excludes protocol overhead, chat events,
replay traffic and commentary updates.

Actual instance counts and infrastructure capacity
would require benchmark-driven sizing.

This architecture is a future design proposal.
It is not part of the currently deployed application.

---

## 18. Architectural Decisions

| Decision | Rationale |
|---|---|
| Modular monolith | Reduced complexity for the challenge scope |
| PostgreSQL persistence | Consistent transactional state |
| Native WebSockets | Direct control over event delivery and replay |
| Sequence-based recovery | Reliable missed-delivery identification |
| Commit before broadcast | Avoid publishing rolled-back deliveries |
| Match-row locking | Protect prediction and simulation consistency |
| Deterministic AI answers | Reduce fabricated numerical statistics |
| Asynchronous commentary | Prevent AI latency from blocking scoring |
| Fail-closed moderation | Avoid publishing unmoderated messages |
| Free-tier deployment | Maintain zero hosting expenditure |

---

## 19. Current Limitations and Future Work

### Current Limitations

- Single backend instance.
- No distributed Redis event bus.
- No transactional outbox.
- Free-tier hosting suspension.
- External AI request limits.
- Delayed AI commentary under backlog.
- In-memory chat rate limiting.
- Simplified cricket simulation rules.
- Limited production load-testing duration.
- No independently established 100,000-client capacity.

### Future Work

- Redis-based horizontal scaling.
- Dedicated simulation and AI workers.
- Persistent AI quota management.
- Transactional outbox.
- Distributed observability.
- More comprehensive cricket rules.
- AI-generated innings highlights.
- Progressive Web App and offline scorecard.
- Push notifications.
- Voice-based interaction.

---

## 20. Conclusion

Krikbuzz Live demonstrates the integration of
real-time communication, transactional database
operations, secure application services and
data-grounded artificial intelligence.

The architecture prioritizes reliable delivery,
persistent state, separation of responsibilities
and failure isolation within the challenge scope.

Production testing demonstrates successful replay
and steady-state broadcasting to 50 concurrent clients.

The system also provides a documented path toward
a more scalable distributed architecture.

---

**Designed and developed by Bhumika Rajput.**
