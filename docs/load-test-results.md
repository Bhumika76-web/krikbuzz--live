## Production Load Test — Connection-Aware Retest

Date: 27 December 2026

### Environment

- Backend: Render Free
- Database: Neon PostgreSQL
- Protocol: Secure WebSocket (WSS)
- Concurrent clients: 50
- Configured measurement window: 30 seconds
- Actual measurement duration: 31,792 ms

### Testing Methodology

The improved load test separates connection establishment,
historical replay and steady-state broadcasting.

All 50 clients must connect and recover historical
deliveries before the live broadcast measurement begins.

### Connection Results

- Connected clients: 50/50
- Average connection time: 1457.12 ms
- P95 connection time: 1432 ms
- Maximum connection time: 7672 ms

### Historical Replay Results

- Expected deliveries: 9
- Complete deliveries: 9
- Successful ball receptions: 450
- Missing deliveries: 0
- Sequence gaps: 0
- Duplicate deliveries: 0

Result: PASSED

### Steady-State Broadcast Results

- Expected deliveries: 13
- Complete deliveries: 13
- Successful ball receptions: 650
- Deliveries within one-second spread: 13/13
- Maximum broadcast spread: 77 ms
- Average broadcast spread: 28.08 ms
- P95 broadcast spread: 77 ms
- Estimated P95 delivery latency: 747 ms
- Missing deliveries: 0
- Sequence gaps: 0
- Duplicate deliveries: 0
- Connection errors: 0
- Unexpected closures: 0

Result: PASSED

### Overall Result

Both replay and steady-state broadcast tests passed.

A total of 1,100 successful ball receptions were
verified across the two evaluated phases.

### Engineering Findings

The initial production test combined connection startup
and live broadcast measurements.

The improved test separates these phases using a
connection readiness barrier and sequence boundaries.

The results support connection startup and replay
overlap as contributors to the initial timing anomaly.

No production backend changes were required.

### Limitations

Broadcast spread measures the difference between the
earliest and latest client reception times.

Estimated delivery latency depends on database
timestamps and client clock synchronization.

This short-duration, single-location, single-instance
test does not establish maximum end-to-end latency,
long-term availability or multi-instance scalability.

Render free-tier inactivity shutdown remains a
deployment limitation.