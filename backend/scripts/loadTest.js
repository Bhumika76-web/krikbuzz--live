const WebSocket = require("ws");

const CLIENT_COUNT = 50;
const TEST_DURATION = 30000;

const API_URL =
    process.env.LOAD_TEST_API_URL ||
    "http://localhost:5000/api";

const WS_URL =
    process.env.LOAD_TEST_WS_URL ||
    "ws://localhost:5000/ws";

const clients = [];
const deliveries = new Map();

let connected = 0;
let errors = 0;
let gaps = 0;
let duplicates = 0;

async function runTest() {
    const response = await fetch(`${API_URL}/matches`);
    const data = await response.json();

    const match = data.matches.find(m => m.id === "demo");

    if (!match) {
        throw new Error("Demo match not found");
    }

    const since = match.current_seq;

    console.log(`Starting from sequence ${since}`);
    console.log(`Connecting ${CLIENT_COUNT} clients...`);

    for (let i = 0; i < CLIENT_COUNT; i++) {
        let lastSeq = since;

        const socket = new WebSocket(
            `${WS_URL}?matchId=demo&since=${since}`
        );

        clients.push(socket);

        socket.on("open", () => {
            connected++;
        });

        socket.on("message", raw => {
            const event = JSON.parse(raw.toString());

            if (event.type !== "ball") return;

            if (event.seq <= lastSeq) {
                duplicates++;
                return;
            }

            if (event.seq !== lastSeq + 1) {
                gaps++;
            }

            lastSeq = event.seq;

            if (!deliveries.has(event.seq)) {
                deliveries.set(event.seq, new Map());
            }

            deliveries.get(event.seq).set(i, Date.now());
        });

        socket.on("error", () => {
            errors++;
        });
    }

    setTimeout(printResults, TEST_DURATION);
}

function printResults() {
    let completeDeliveries = 0;
    let incompleteDeliveries = 0;
    let maxSpread = 0;
    let withinOneSecond = 0;

    for (const [seq, arrivals] of deliveries) {
        if (arrivals.size !== CLIENT_COUNT) {
            incompleteDeliveries++;
            continue;
        }

        const times = [...arrivals.values()];

        const spread = Math.max(...times) -
                       Math.min(...times);

        completeDeliveries++;

        maxSpread = Math.max(maxSpread, spread);

        if (spread <= 1000) {
            withinOneSecond++;
        }

        console.log(
            `Seq ${seq}: ${arrivals.size}/50 clients | Spread: ${spread}ms`
        );
    }

    console.log("\n===== LOAD TEST RESULTS =====");

    console.table({
        requestedClients: CLIENT_COUNT,
        connectedClients: connected,
        completeDeliveries,
        incompleteDeliveries,
        withinOneSecond,
        maxBroadcastSpreadMs: maxSpread,
        sequenceGaps: gaps,
        duplicateDeliveries: duplicates,
        connectionErrors: errors
    });

    const passed =
        connected === CLIENT_COUNT &&
        completeDeliveries > 0 &&
        incompleteDeliveries === 0 &&
        completeDeliveries === withinOneSecond &&
        gaps === 0 &&
        duplicates === 0 &&
        errors === 0;

    console.log(passed ? "TEST PASSED" : "TEST FAILED");

    clients.forEach(socket => socket.terminate());

    process.exit(passed ? 0 : 1);
}

runTest().catch(error => {
    console.error(error);
    process.exit(1);
});