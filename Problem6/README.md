## Scoreboard Module – Backend Architecture Spec

### Purpose
Provide a secure, scalable backend module to maintain a live Top‑10 scoreboard. Users perform an action; when completed, an authenticated request increments the user’s score and the leaderboard updates in real time.

---

### Functional Requirements
- Users have scores; the UI displays the Top‑10 leaderboard.
- Completing an action triggers an API call to increase the user’s score.
- Leaderboard updates are pushed in real time to connected clients.
- Prevent unauthorized/malicious score inflation.

### Non‑Functional Requirements
- Low latency updates (p95 < 300 ms from write to broadcast).
- High read throughput for leaderboard queries.
- Horizontal scalability; stateless API tier.
- Strong auditability and observability (tracing, metrics, logs).
- Data integrity and anti‑abuse protections.

---

### High‑Level Design
- API service (stateless) behind a gateway; authenticates users and rate‑limits.
- Data store for durable scores (relational or key‑value). A cache optimizes leaderboard reads.
- Real‑time service (WebSocket or SSE) broadcasts leaderboard deltas/frames.
- Background workers compute and refresh the Top‑10 efficiently and handle retries.

```mermaid
flowchart LR
  subgraph Client
    UI[Web App]
  end
  subgraph Edge
    GW[API Gateway / WAF / Rate Limit]
  end
  subgraph Backend
    API[Score API]
    RT[Realtime Service\n(WS/SSE)]
    Q[Queue]
    WRK[Worker]
    DB[(Scores DB)]
    CACHE[(Cache / Redis)]
  end

  UI -- HTTPS --> GW -- JWT/OAuth --> API
  API -- write score --> DB
  API -- enqueue event --> Q
  WRK -- recompute Top-10 --> DB
  WRK -- update --> CACHE
  RT <-- pub/sub --> CACHE
  RT -- push updates --> UI
```

---

### Data Model (logical)
- User: `id`, `displayName`, `createdAt`.
- Score: `userId (PK/FK)`, `score`, `updatedAt`.
- Leaderboard View: materialized Top‑N (10) derived from scores; cached.

Relational example:
- `scores(user_id PK, score BIGINT NOT NULL DEFAULT 0, updated_at TIMESTAMP)`
- Index: `scores(score DESC, updated_at DESC)` for efficient Top‑N.

---

### API Contracts

Base URL: `/api/v1` (all responses JSON; errors follow RFC 9457‑style problem details).

- POST `/scores/increment`
  - Auth: required (JWT/OAuth 2.0 access token).
  - Body:
    ```json
    { "amount": 1, "clientActionId": "uuid-optional" }
    ```
  - Semantics: increments the authenticated user’s score by `amount` (bounded; default 1). Idempotent on `clientActionId` for 24h.
  - Responses:
    - 200:
      ```json
      { "userId": "u_123", "newScore": 42, "updatedAt": "2025-10-15T12:34:56Z" }
      ```
    - 400: invalid amount.
    - 401/403: unauthenticated/forbidden.
    - 409: duplicate `clientActionId` with conflicting parameters.

- GET `/leaderboard/top?limit=10`
  - Public read; optional auth for personalization.
  - Responses:
    ```json
    {
      "entries": [
        { "rank": 1, "userId": "u_9", "displayName": "Ada", "score": 999 },
        { "rank": 2, "userId": "u_2", "displayName": "Lin", "score": 990 }
      ],
      "asOf": "2025-10-15T12:34:56Z"
    }
    ```

- GET `/realtime/token`
  - Returns short‑lived token or signed URL for WS/SSE connection.

Realtime channel: `leaderboard.top10` broadcasts frames:
```json
{ "type": "top10.replace", "asOf": "2025-10-15T12:34:56Z", "entries": [ /* same as GET */ ] }
```
Delta form (optional optimization):
```json
{ "type": "top10.delta", "changes": [ { "rank": 3, "userId": "u_3", "score": 512 } ] }
```

---

### Execution Flow (Sequence)
```mermaid
sequenceDiagram
  actor U as User
  participant UI as Frontend
  participant GW as API Gateway
  participant API as Score API
  participant DB as Scores DB
  participant Q as Queue
  participant WRK as Worker
  participant C as Cache
  participant RT as Realtime

  U->>UI: Completes action
  UI->>GW: POST /scores/increment (JWT, amount, clientActionId)
  GW->>API: Forward (rate‑limited, WAF checks)
  API->>DB: Atomic increment (SELECT FOR UPDATE / INCR)
  API-->>UI: 200 {newScore}
  API->>Q: enqueue ScoreUpdated(userId, newScore)
  WRK->>DB: recompute/verify Top‑10 (windowed query)
  WRK->>C: set leaderboard:top10
  C-->>RT: publish update
  RT-->>UI: push top10.replace/delta
```

---

### Core Algorithms and Storage
- Increment strategy:
  - Relational: `UPDATE scores SET score = score + :amount, updated_at = now() WHERE user_id = :uid` with row‑level lock.
  - Redis: `HINCRBY scores :uid :amount`; periodic flush to DB for durability.
- Leaderboard computation:
  - Query: `SELECT user_id, score FROM scores ORDER BY score DESC, updated_at ASC LIMIT 10`.
  - Materialize Top‑10 into cache key `leaderboard:top10` with TTL (e.g., 3s) and event‑driven invalidation on updates.

---

### Security & Abuse Prevention
- Authentication: JWT/OAuth 2.0; validate signature, `aud`, `exp`.
- Authorization: only self‑score increments (userId from token), admins may use service keys.
- Input validation: `amount` ∈ [1, MAX_INCREMENT] (e.g., 5).
- Idempotency: `clientActionId` with per‑user key to ensure single credit per action.
- Rate limiting: token+IP sliding window (e.g., 60/min) at gateway and per‑route.
- Replay protection: require TLS, reject stale tokens, bind `clientActionId` to token `sub`.
- Anti‑automation: optional proof‑of‑work or challenge for anonymous reads; device fingerprinting where appropriate.
- Audit log: append‑only `score_events(user_id, amount, source, action_id, created_at)`.

---

### Reliability & Consistency
- API writes are strongly consistent within a single user’s row.
- Leaderboard is eventually consistent within a short SLA (≤ 1s typical, ≤ 5s worst under load).
- Retry semantics:
  - Queue is at‑least‑once; worker is idempotent on `action_id`.
  - Broadcasts are best‑effort; clients rehydrate via GET on reconnect.

---

### Observability
- Metrics: increment latency, DB/Redis ops, queue lag, broadcast fan‑out, cache hit rate, 4xx/5xx.
- Tracing: distributed traces across gateway→API→DB→queue→worker→cache→RT.
- Logs: structured JSON with userId hashing, actionId, requestId.

---

### Deployment & Scaling
- API tier: N replicas behind autoscaling on CPU/RPS; zero state.
- DB: primary + read replica(s) (if needed for analytics). Consider partitioning if >10M users.
- Cache: Redis cluster with pub/sub enabled.
- Queue: managed (e.g., SQS, Kafka) depending on throughput.
- Realtime: dedicated service or managed provider; shard by channel.

---

### Testing Strategy
- Unit: validation, idempotency key semantics, ranking logic.
- Integration: DB increment under concurrency, cache invalidation, queue round‑trip.
- Contract: OpenAPI for routes; mock server in CI.
- Load: write bursts and fan‑out (e.g., 10k concurrent clients) with SLA checks.

---

### OpenAPI (excerpt)
```yaml
openapi: 3.0.3
info: { title: Scoreboard API, version: 1.0.0 }
paths:
  /api/v1/scores/increment:
    post:
      security: [ { bearerAuth: [] } ]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                amount: { type: integer, minimum: 1, maximum: 5, default: 1 }
                clientActionId: { type: string, format: uuid }
              additionalProperties: false
      responses:
        '200': { description: OK }
  /api/v1/leaderboard/top:
    get:
      parameters:
        - in: query
          name: limit
          schema: { type: integer, minimum: 1, maximum: 50, default: 10 }
      responses:
        '200': { description: OK }
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

---

### Implementation Notes & Improvements
- Start with a relational DB for integrity; add Redis for hot leaderboard and idempotency keys.
- If traffic grows, move increments to Redis as the source of truth with periodic durable flush.
- Prefer SSE for simpler infra; upgrade to WebSocket if bidirectional features are needed later.
- Consider a stream processor (e.g., Kafka + ksql/Flink) if global ranking beyond Top‑10 becomes required.

---

### Acceptance Criteria
- Authenticated increment updates the caller’s score and returns 200 within p95 < 200 ms under baseline load.
- Leaderboard GET returns Top‑10 consistent with last successful recomputation.
- Connected clients receive leaderboard updates within 1 second of a score change.
- Duplicate `clientActionId` does not double‑count.
- Rate limits and validation block malformed or abusive requests.


