
# AI Usage and Development Transparency

**Project:** Krikbuzz Live  
**Developer:** Bhumika Rajput  
**Challenge:** Full Stack Developer Build  
**Development Period:** December 2026

---

## 1. Overview

Krikbuzz Live was developed using an AI-assisted software
engineering workflow.

AI tools were used for architectural planning, code generation,
implementation guidance, debugging, testing, documentation
and technical learning.

The development process involved iterative implementation,
local execution, manual verification, automated testing,
Git version control and production deployment.

This document distinguishes development-time AI assistance
from the AI features integrated into the application.

---

## 2. AI Tools Used

| AI Tool | Purpose |
|---|---|
| ChatGPT | Planning, architecture, code generation, debugging, testing, documentation and technical explanations |
| Google Gemini API | Runtime question classification, chat moderation and commentary style selection |

---

## 3. Development-Time AI Usage Log

### Phase 1: Requirement Analysis and Planning

AI assistance was used to:

- Break down the challenge requirements.
- Identify mandatory and optional features.
- Create a milestone-based implementation roadmap.
- Evaluate suitable technology stacks.
- Identify security, reliability and deployment concerns.

Implementation decisions:

- React and Vite for the frontend.
- Express and Node.js for the backend.
- PostgreSQL for persistent application state.
- Native WebSockets for real-time communication.
- Gemini for AI-powered application features.
- Free-tier infrastructure for deployment.

### Phase 2: Project Setup and Database Design

AI assistance was used to:

- Generate initial project structure.
- Configure environment variables.
- Design the relational database schema.
- Create database initialization scripts.
- Configure PostgreSQL connection pooling.
- Diagnose database connectivity and DNS issues.

Verification:

- Successful database connection.
- Successful schema initialization.
- Successful health endpoint response.
- Git repository and environment configuration checks.

### Phase 3: Authentication and Authorization

AI assistance was used to:

- Generate authentication controllers and middleware.
- Implement password hashing.
- Implement JWT authentication.
- Design role-based access control.
- Generate authentication test cases.

Verification:

- Successful fan registration and login.
- Duplicate email rejection.
- Invalid credential rejection.
- Protected endpoint authentication.
- Administrator authorization.
- Eight automated authentication tests passed.

### Phase 4: Cricket Simulation Engine

AI assistance was used to:

- Design weighted cricket delivery outcomes.
- Implement score and over calculations.
- Handle legal and illegal deliveries.
- Implement innings transitions.
- Design automatic match-cycle resets.
- Maintain persistent delivery sequences.

Verification:

- Automatic score progression.
- Correct legal delivery counting.
- Run-rate calculation.
- Innings transitions.
- Match-cycle continuation.
- Persistent match state.

### Phase 5: Real-Time WebSocket Communication

AI assistance was used to:

- Implement the native WebSocket server.
- Design sequence-based historical replay.
- Implement buffering during replay.
- Add duplicate prevention.
- Implement reconnection and heartbeat mechanisms.
- Design backpressure protection.

Verification:

- Live delivery broadcasting.
- Historical replay after disconnection.
- Ordered delivery sequences.
- Recovery of missed deliveries.
- Concurrent-client load testing.

### Phase 6: Predictions and Leaderboard

AI assistance was used to:

- Design prediction validation rules.
- Implement prediction locking.
- Implement transaction-based concurrency control.
- Develop bucket-based scoring.
- Implement leaderboard aggregation.
- Generate prediction test cases.

Verification:

- Successful upcoming-over predictions.
- Duplicate prediction rejection.
- Started-over prediction rejection.
- Correct scoring.
- Real-time leaderboard updates.
- Fifteen automated prediction tests passed.

### Phase 7: AI-Moderated Chat

AI assistance was used to:

- Design moderation prompts.
- Implement chat validation.
- Develop per-user rate limiting.
- Implement persistent chat history.
- Broadcast approved messages.
- Handle AI provider failures.

Verification:

- Normal cricket conversations accepted.
- Abusive messages rejected.
- Rate limits enforced.
- Real-time chat delivery verified.
- Seven automated chat tests passed.

### Phase 8: Ask AI and Commentary

AI assistance was used to:

- Design supported question intents.
- Develop database-backed statistics queries.
- Implement deterministic answer construction.
- Design unavailable-information responses.
- Implement asynchronous commentary processing.
- Introduce persistent pending-commentary state.
- Implement retry backoff.

Verification:

- Correct current-score responses.
- Correct top-batter responses.
- Refusal of unsupported information.
- AI-assisted commentary displayed.
- Sixteen automated AI tests passed.

### Phase 9: Frontend Development

AI assistance was used to:

- Design the visual layout.
- Generate React components.
- Implement authentication context.
- Develop the live-match custom hook.
- Integrate REST APIs and WebSockets.
- Implement loading, empty and error states.
- Develop responsive dashboard components.

Verification:

- Successful frontend build.
- ESLint checks passed.
- Mobile layout manually verified.
- Authentication and dashboard functionality verified.

### Phase 10: Production Deployment

AI assistance was used to:

- Configure production environment variables.
- Configure allowed frontend origins.
- Configure Render backend deployment.
- Configure Vercel frontend deployment.
- Configure production API and WebSocket URLs.
- Troubleshoot deployment and connectivity issues.

Verification:

- Public frontend accessible.
- Public backend health endpoint operational.
- Production WebSocket connection established.
- All 27 reported manual production checks passed.

### Phase 11: Performance Testing

AI assistance was used to:

- Generate a 50-client WebSocket load-testing script.
- Analyze an initial production performance failure.
- Improve the measurement methodology.
- Separate historical replay from steady-state broadcasting.
- Calculate average and percentile arrival spreads.
- Document performance results and limitations.

The initial production test recorded a maximum arrival
spread of 3167 milliseconds.

The improved test introduced a connection readiness barrier
and separate sequence boundaries for replay and live events.

Production retest results:

- 50 concurrent clients connected.
- 9 historical replay deliveries verified.
- 13 steady-state live deliveries verified.
- 1100 successful ball receptions.
- Maximum steady-state arrival spread: 77 ms.
- Average steady-state arrival spread: 28.08 ms.
- Estimated P95 delivery latency: 747 ms.
- Zero missing deliveries.
- Zero duplicate deliveries.
- Zero sequence gaps.
- Zero connection errors.

The original failed result was retained in the testing
documentation for transparency.

### Phase 12: Documentation and Technical Learning

AI assistance was used to:

- Prepare README documentation.
- Prepare architecture diagrams.
- Document database relationships.
- Explain implementation trade-offs.
- Document testing methodology.
- Design a proposed distributed architecture.
- Prepare technical walkthrough material.

The proposed 100,000-user architecture is documented
as future work rather than an implemented capability.

---

## 4. Runtime AI Integration

### 4.1 Ask AI

Model:

    gemini-3.5-flash-lite

Purpose:

Understand natural-language cricket questions and
classify them into supported application intents.

Processing pipeline:

```mermaid
flowchart LR
    A[User Question]
    B[Gemini Intent Classification]
    C[Stored Match Statistics]
    D[Deterministic Answer Builder]
    E[Factual Response]

    A --> B --> C --> D --> E
```

Gemini does not independently generate the numerical
statistics returned by the application.

The backend retrieves relevant stored match data and
constructs the response using deterministic logic.

This reduces the risk of fabricated scores, player
statistics and match outcomes.

Unsupported questions receive an explicit
unavailable-information response.

### 4.2 AI Chat Moderation

Purpose:

Identify abusive, threatening or otherwise
disallowed fan messages.

The moderation service classifies submitted
messages as allowed or blocked.

Approved messages are persisted and broadcast.

Blocked messages are rejected with HTTP 422.

When the AI provider is unavailable, the application
fails closed instead of publishing unmoderated messages.

AI moderation is not guaranteed to identify every
harmful message or avoid every false positive.

### 4.3 AI-Assisted Commentary

Purpose:

Enhance factual ball-by-ball commentary using
AI-selected commentary styles.

Processing pipeline:

```mermaid
flowchart TD
    A[Committed Cricket Delivery]
    B[Immediate Factual Commentary]
    C[Live WebSocket Broadcast]
    D[Persistent Pending AI Work]
    E[Gemini Style Selection]
    F[Deterministic Commentary Rendering]
    G[Store Enhanced Commentary]
    H[Broadcast Commentary Update]

    A --> B --> C
    A --> D --> E --> F --> G --> H
```

The AI worker operates asynchronously.

The live scoring pipeline does not wait for Gemini.

Gemini selects from controlled commentary styles,
while actual names, runs, extras and scores are
supplied by the application.

This prevents the commentary renderer from inventing
numerical match facts.

---

## 5. Representative AI Requests

The following are representative summaries of development
requests, not verbatim conversation transcripts.

| Development Request | Purpose |
|---|---|
| Design a full-stack architecture for a live cricket platform | System planning |
| Implement JWT authentication with fan and admin roles | Authentication |
| Generate a persistent PostgreSQL schema | Database design |
| Implement cricket scoring with legal and illegal deliveries | Simulation |
| Implement WebSocket replay using sequence numbers | Real-time reliability |
| Prevent predictions after an over begins | Concurrency control |
| Implement bucket-based prediction scoring | Business logic |
| Moderate chat messages using Gemini | Content moderation |
| Ground AI answers in stored match statistics | Hallucination reduction |
| Process AI commentary asynchronously | Failure isolation |
| Test 50 concurrent WebSocket clients | Performance testing |
| Separate replay from steady-state measurements | Testing methodology |
| Prepare architecture and setup documentation | Documentation |

---

## 6. Verification of AI-Assisted Output

AI-generated suggestions were not treated as
automatically correct.

The development workflow included:

1. Reviewing suggested implementation steps.
2. Integrating code into the project.
3. Executing the application locally.
4. Observing actual runtime behavior.
5. Running automated tests.
6. Investigating errors and failed checks.
7. Refining the implementation or test methodology.
8. Committing verified changes to Git.
9. Deploying the application.
10. Performing manual production verification.

### Verification Summary

| Verification Activity | Result |
|---|---|
| Automated backend tests | 46/46 passed |
| Frontend ESLint | Passed |
| Frontend production build | Passed |
| Manual production checks | 27/27 reported passed |
| Production WebSocket replay | Passed |
| Production steady-state broadcast | Passed |

Detailed testing evidence:

- [Load Test Results](docs/load-test-results.md)
- [Production Functionality Test Report](docs/production-test-results.md)

---

## 7. Examples of Iterative Problem Solving

### Database Connectivity

Problem:

Intermittent PostgreSQL connectivity and DNS
resolution failures interrupted development.

AI assistance:

Suggested diagnostic commands, connection-pool
configuration and error-handling improvements.

Verification:

Database connectivity was restored and the
application resumed successful database operations.

### WebSocket Delivery Timing

Problem:

The initial production load test exceeded the
one-second arrival-spread threshold.

AI assistance:

Identified connection startup and replay overlap
as possible contributors.

Resolution:

Separated connection establishment, historical
replay and steady-state broadcast measurements.

Verification:

The subsequent test passed with a maximum
steady-state arrival spread of 77 milliseconds.

This does not establish maximum absolute
end-to-end delivery latency.

### AI Commentary Backlog

Problem:

Asynchronous AI commentary processing can fall
behind live delivery generation.

AI assistance:

Suggested persistent pending-work storage,
batch processing, retry backoff and quota management.

Implemented:

Persistent pending commentary, batch processing
and retry backoff.

Deferred:

A dedicated persistent AI quota manager.

Reason:

The working deployment was preserved before
submission to avoid introducing unnecessary
last-minute changes.

---

## 8. Security and Responsible AI Practices

- API keys are stored in environment variables.
- AI credentials are not included in public source code.
- User input is treated as untrusted data.
- AI outputs are validated against supported formats.
- Numerical cricket answers originate from stored data.
- Unsupported information is explicitly refused.
- Chat moderation failures are handled conservatively.
- AI commentary processing does not block live scoring.
- External AI limitations are documented.

These measures reduce risk but do not guarantee
perfect AI accuracy or immunity to malicious input.

---

## 9. AI and Infrastructure Limitations

The Gemini free-tier dashboard showed the following
limits for the selected model during development:

| Resource | Observed Limit |
|---|---:|
| Requests per minute | 15 |
| Tokens per minute | 250000 |
| Requests per day | 500 |

These limits are provider-controlled and may change.

The application shares its Gemini allowance across
Ask AI, chat moderation and commentary enhancement.

Continuous AI enhancement of every delivery is not
guaranteed within the current free-tier allowance.

Additional limitations:

- AI responses depend on external provider availability.
- Intent classification may be incorrect.
- Moderation may produce false positives or negatives.
- AI commentary may be delayed.
- Render may suspend the backend during inactivity.
- Neon imposes compute and storage allowances.

Uninterrupted simulation and continuous AI availability
throughout the evaluation period are not guaranteed.

---

## 10. Developer Responsibility

AI tools provided substantial implementation assistance,
including generated code, debugging suggestions,
architecture guidance and documentation drafts.

Bhumika Rajput carried out the development workflow,
local execution, configuration, testing, version control
and deployment with AI assistance.

The project is presented as AI-assisted development,
not as an entirely unaided implementation.

The developer remains responsible for understanding,
reviewing and explaining the implementation and its
limitations during the technical evaluation.

---

## 11. Conclusion

AI assistance accelerated the development of Krikbuzz Live
and supported iterative engineering, testing and learning.

Runtime AI features were designed around factual grounding,
controlled output and failure isolation.

The project demonstrates practical AI-assisted full-stack
development while documenting verification evidence,
architectural trade-offs and known limitations.

---

**Developer:** Bhumika Rajput  
**Project:** Krikbuzz Live  
**December 2026**
