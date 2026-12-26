# WebSocket Load Test Results

## Test Environment

- Date: December 27, 2026
- Environment: Local development
- Backend: Node.js and Express
- WebSocket library: ws
- Database: Neon PostgreSQL
- Concurrent clients: 50
- Test duration: 30 seconds
- Match ID: demo

## Results

| Metric | Result |
|---|---:|
| Requested clients | 50 |
| Connected clients | 50 |
| Complete deliveries | 12 |
| Total successful ball receptions | 600 |
| Incomplete deliveries | 0 |
| Deliveries within 1-second spread | 12 |
| Maximum broadcast spread | 3 ms |
| Sequence gaps | 0 |
| Duplicate deliveries | 0 |
| Connection errors | 0 |

## Final Result

TEST PASSED

All 50 simultaneous clients received all 12
observed ball events without missing or duplicate
sequence numbers.

The maximum arrival-time spread across clients
was 3 milliseconds.

## Reproduction

Start the backend:

    cd backend
    npm run dev

In a separate terminal:

    cd backend
    node scripts/loadTest.js

## Limitations

This test measures the arrival-time spread across
50 local WebSocket clients, rather than absolute
end-to-end network latency.

Production latency, long-duration stability and
multi-instance scalability require separate tests.