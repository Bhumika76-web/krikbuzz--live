const WebSocket = require("ws");

const CLIENT_COUNT = 50;
const TEST_DURATION = 30000;
const CONNECTION_TIMEOUT = 60000;
const DRAIN_DURATION = 3000;
const MAX_SPREAD = 1000;

const API_URL =
    process.env.LOAD_TEST_API_URL ||
    "http://localhost:5000/api";

const WS_URL =
    process.env.LOAD_TEST_WS_URL ||
    "ws://localhost:5000/ws";

const clients = [];
const deliveries = new Map();
const connectionTimes = [];

let connected = 0;
let errors = 0;
let gaps = 0;
let duplicates = 0;
let unexpectedClosures = 0;

let measurementStart = null;
let measurementEnd = null;
let measurementSince = null;
let measurementUntil = null;
let shuttingDown = false;

const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

async function getCurrentSequence() {

    const response = await fetch(
        `${API_URL}/matches`,
        {
            signal: AbortSignal.timeout(60000)
        }
    );

    if (!response.ok) {
        throw new Error(
            `Matches API returned ${response.status}`
        );
    }

    const data = await response.json();

    const match = data.matches.find(
        m => m.id === "demo"
    );

    if (!match) {
        throw new Error("Demo match not found");
    }

    return match.current_seq;
}

async function waitUntil(
    condition,
    timeout,
    message
) {

    const deadline = Date.now() + timeout;

    while (!condition()) {

        if (Date.now() >= deadline) {
            throw new Error(message);
        }

        await sleep(100);
    }
}

function connectClient(index, since) {

    const startedAt = Date.now();

    const url = new URL(WS_URL);

    url.searchParams.set("matchId", "demo");
    url.searchParams.set("since", since);

    const socket = new WebSocket(url);

    const client = {
        socket,
        index,
        lastSeq: since,
        opened: false
    };

    clients.push(client);

    socket.on("open", () => {

        client.opened = true;
        connected++;

        connectionTimes.push(
            Date.now() - startedAt
        );
    });

    socket.on("message", raw => {

        const receivedAt = Date.now();

        let event;

        try {
            event = JSON.parse(raw.toString());
        } catch {
            errors++;
            return;
        }

        if (event.type !== "ball") {
            return;
        }

        if (!Number.isInteger(event.seq)) {
            errors++;
            return;
        }

        if (event.seq <= client.lastSeq) {

            duplicates++;
            return;
        }

        if (event.seq !== client.lastSeq + 1) {

            gaps++;
        }

        client.lastSeq = event.seq;

        if (!deliveries.has(event.seq)) {

            deliveries.set(event.seq, {
                arrivals: new Map(),
                createdAt: Date.parse(
                    event.created_at
                )
            });
        }

        deliveries
            .get(event.seq)
            .arrivals
            .set(index, receivedAt);
    });

    socket.on("error", error => {

        errors++;

        console.error(
            `Client ${index + 1}:`,
            error.message
        );
    });

    socket.on("close", () => {

        if (!shuttingDown) {
            unexpectedClosures++;
        }
    });
}

function average(values) {

    if (values.length === 0) return 0;

    return Number(
        (
            values.reduce((a, b) => a + b, 0) /
            values.length
        ).toFixed(2)
    );
}

function percentile(values, p) {

    if (values.length === 0) return 0;

    const sorted = [...values].sort(
        (a, b) => a - b
    );

    const index =
        Math.ceil((p / 100) * sorted.length) - 1;

    return sorted[Math.max(0, index)];
}

function evaluateRange(from, to) {

    let complete = 0;
    let incomplete = 0;
    let withinOneSecond = 0;

    const spreads = [];
    const estimatedLatencies = [];

    for (let seq = from; seq <= to; seq++) {

        const delivery = deliveries.get(seq);

        if (
            !delivery ||
            delivery.arrivals.size !== CLIENT_COUNT
        ) {

            incomplete++;

            console.log(
                `Seq ${seq}: INCOMPLETE`
            );

            continue;
        }

        const times = [
            ...delivery.arrivals.values()
        ];

        const spread =
            Math.max(...times) -
            Math.min(...times);

        spreads.push(spread);

        complete++;

        if (spread <= MAX_SPREAD) {
            withinOneSecond++;
        }

        if (Number.isFinite(delivery.createdAt)) {

            times.forEach(time => {

                estimatedLatencies.push(
                    time - delivery.createdAt
                );
            });
        }

        console.log(
            `Seq ${seq}: ` +
            `${CLIENT_COUNT}/${CLIENT_COUNT} clients` +
            ` | Spread: ${spread}ms`
        );
    }

    return {
        expected: Math.max(0, to - from + 1),
        complete,
        incomplete,
        withinOneSecond,
        maxSpread: Math.max(0, ...spreads),
        averageSpread: average(spreads),
        p95Spread: percentile(spreads, 95),
        estimatedP95Latency:
            estimatedLatencies.length > 0
                ? percentile(estimatedLatencies, 95)
                : "Unavailable"
    };
}

async function runTest() {

    console.log("\n===== SERVER WARMUP =====");

    const initialSeq =
        await getCurrentSequence();

    // Request a small historical replay deliberately.
    const since = Math.max(0, initialSeq - 5);

    console.log(
        `Current sequence: ${initialSeq}`
    );

    console.log(
        `Replay requested from: ${since}`
    );

    console.log(
        `Connecting ${CLIENT_COUNT} clients...`
    );

    for (let i = 0; i < CLIENT_COUNT; i++) {

        connectClient(i, since);
    }

    await waitUntil(
        () => connected === CLIENT_COUNT,
        CONNECTION_TIMEOUT,
        "Not all clients connected in time"
    );

    console.log(
        "\nAll 50 clients connected."
    );

    console.log("\n===== CONNECTION RESULTS =====");

    console.table({
        requestedClients: CLIENT_COUNT,
        connectedClients: connected,
        averageConnectionMs:
            average(connectionTimes),
        p95ConnectionMs:
            percentile(connectionTimes, 95),
        maxConnectionMs:
            Math.max(...connectionTimes)
    });

    // Capture a fixed replay target after all
    // WebSocket connections have opened.
    const replayTarget =
        await getCurrentSequence();

    await waitUntil(
        () => clients.every(
            client =>
                client.lastSeq >= replayTarget
        ),
        CONNECTION_TIMEOUT,
        "Historical replay did not complete"
    );

    console.log("\n===== REPLAY TEST =====");

    const replay = evaluateRange(
        since + 1,
        replayTarget
    );

    const replayPassed =
        replay.expected > 0 &&
        replay.incomplete === 0 &&
        gaps === 0 &&
        duplicates === 0 &&
        errors === 0 &&
        unexpectedClosures === 0;

    console.table({
        expectedDeliveries: replay.expected,
        completeDeliveries: replay.complete,
        incompleteDeliveries: replay.incomplete,
        sequenceGaps: gaps,
        duplicates,
        errors
    });

    console.log(
        replayPassed
            ? "REPLAY TEST PASSED"
            : "REPLAY TEST FAILED"
    );

    // Establish a new sequence boundary after
    // connection and replay have completed.
    measurementSince =
        await getCurrentSequence();

    measurementStart = Date.now();

    console.log(
        "\n===== STEADY-STATE TEST ====="
    );

    console.log(
        `Measuring new deliveries after ` +
        `sequence ${measurementSince}`
    );

    console.log(
        "Measuring for 30 seconds..."
    );

    await sleep(TEST_DURATION);

    measurementUntil =
        await getCurrentSequence();

    measurementEnd = Date.now();

    // Allow in-flight deliveries to arrive.
    await sleep(DRAIN_DURATION);

    const result = evaluateRange(
        measurementSince + 1,
        measurementUntil
    );

    console.log(
        "\n===== BROADCAST RESULTS ====="
    );

    console.table({
        requestedClients: CLIENT_COUNT,
        connectedClients: connected,

        measurementDurationMs:
            measurementEnd - measurementStart,

        expectedDeliveries: result.expected,

        completeDeliveries: result.complete,

        incompleteDeliveries: result.incomplete,

        successfulBallReceptions:
            result.complete * CLIENT_COUNT,

        withinOneSecond:
            result.withinOneSecond,

        maxBroadcastSpreadMs:
            result.maxSpread,

        averageBroadcastSpreadMs:
            result.averageSpread,

        p95BroadcastSpreadMs:
            result.p95Spread,

        estimatedP95DeliveryLatencyMs:
            result.estimatedP95Latency,

        sequenceGaps: gaps,

        duplicateDeliveries: duplicates,

        connectionErrors: errors,

        unexpectedClosures
    });

    const broadcastPassed =
        connected === CLIENT_COUNT &&
        result.complete > 0 &&
        result.incomplete === 0 &&
        result.complete ===
            result.withinOneSecond &&
        gaps === 0 &&
        duplicates === 0 &&
        errors === 0 &&
        unexpectedClosures === 0;

    console.log(
        broadcastPassed
            ? "BROADCAST TEST PASSED"
            : "BROADCAST TEST FAILED"
    );

    const passed =
        replayPassed && broadcastPassed;

    console.log(
        passed
            ? "\nOVERALL TEST PASSED"
            : "\nOVERALL TEST FAILED"
    );

    shutdown(passed ? 0 : 1);
}

function shutdown(exitCode) {

    shuttingDown = true;

    clients.forEach(client => {

        client.socket.terminate();
    });

    process.exit(exitCode);
}

runTest().catch(error => {

    console.error("\nTEST FAILED:", error.message);

    shutdown(1);
});