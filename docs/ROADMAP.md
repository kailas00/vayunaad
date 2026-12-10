# Known limitations and roadmap

Each item is a good starting point for a contribution.

## Correctness
- **No day/night limits.** `zone_threshold` always applies the daytime limit. CPCB night limits (22:00–06:00) are lower.
- **Status colours ignore zone type.** `noise_status` uses the same cut-offs for a hospital and a market.
- **Alert duration keeps growing** after an alert is resolved, because it is computed from the creation time.
- **Simulated figures** such as Lmax, L10, L90 and night noise are randomised on each request.
- **Complaint numbers** are random and not checked for collisions.

## Security
- Demo credentials are built into the login page and seeded at startup. Both need to be switchable off.
- No rate limiting on login or registration, and no password reset.
- Tokens are kept in `localStorage` and cannot be revoked before they expire.
- The WebSocket stream is unauthenticated (it carries only readings and counts).

## Data
- No MongoDB indexes, including a unique index on user email.
- The in-memory store supports only the query operators this app uses.
- No migrations or retention policy. Time-series readings need dedicated storage.

## Next steps
1. Ingestion endpoint (HTTP or MQTT) with device authentication for real sensor nodes
2. Day/night and zone-aware compliance rules
3. Sound classification (for example YAMNet) in place of simulated sources
4. Dashboards driven by the WebSocket stream
5. Docker Compose setup and deployment guide
