const { WebSocketServer, WebSocket } = require("ws");

const {
    getBalls,
    matchEvents
} = require("../services/matchService");

function initializeWebSocket(server) {
    const wss = new WebSocketServer({
        server,
        path: "/ws",
        maxPayload: 16384
    });

    function sendBall(socket, ball) {
        if (socket.readyState !== WebSocket.OPEN) {
            return;
        }

        if (ball.seq <= socket.lastSeq) return;

        // Disconnect slow clients rather than
        // allowing unlimited memory usage.
        if (socket.bufferedAmount > 1024 * 1024) {
            socket.close(1013, "Reconnect required");
            return;
        }

        socket.send(JSON.stringify(ball));
        socket.lastSeq = ball.seq;
    }

    wss.on("connection", async (socket, req) => {
        const url = new URL(
            req.url,
            "http://localhost"
        );

        const matchId = url.searchParams.get("matchId");
        const since = Number(
            url.searchParams.get("since") ?? 0
        );

        if (
            !matchId ||
            !Number.isSafeInteger(since) ||
            since < 0 ||
            since > 2147483647
        ) {
            socket.close(1008, "Invalid parameters");
            return;
        }

        socket.matchId = matchId;
        socket.lastSeq = since;
        socket.replaying = true;
        socket.pending = [];
        socket.isAlive = true;

        socket.on("pong", () => {
            socket.isAlive = true;
        });

        socket.on("error", () => {
            socket.terminate();
        });

        try {
            // Replay previously missed deliveries.
            const history = await getBalls(
                matchId,
                since
            );

            for (const ball of history) {
                sendBall(socket, ball);
            }

            // Deliver events received during replay.
            socket.pending.sort(
                (a, b) => a.seq - b.seq
            );

            for (const ball of socket.pending) {
                sendBall(socket, ball);
            }

            socket.pending = [];
            socket.replaying = false;

        } catch (error) {
            socket.close(1011, "Replay failed");
        }
    });

    function broadcast(ball) {
        for (const socket of wss.clients) {
            if (
                socket.matchId !== ball.matchId ||
                socket.readyState !== WebSocket.OPEN
            ) {
                continue;
            }

            if (socket.replaying) {
                socket.pending.push(ball);

                if (socket.pending.length > 1000) {
                    socket.close(1013, "Reconnect required");
                }
            } else {
                sendBall(socket, ball);
            }
        }
    }

    matchEvents.on("ball", broadcast);

    function broadcastLeaderboard(event) {
    for (const socket of wss.clients) {
        if (
            socket.readyState === WebSocket.OPEN &&
            socket.matchId === event.matchId &&
            !socket.replaying
        ) {
            if (socket.bufferedAmount > 1024 * 1024) {
                socket.close(1013, "Client too slow");
                continue;
            }

            socket.send(JSON.stringify(event));
        }
    }
}

matchEvents.on(
    "leaderboard",
    broadcastLeaderboard
);

function broadcastChat(event) {

    for (const socket of wss.clients) {

        if (
            socket.readyState === WebSocket.OPEN &&
            socket.matchId === event.matchId
        ) {

            if (socket.bufferedAmount > 1024 * 1024) {

                socket.close(1013, "Client too slow");

                continue;
            }

            socket.send(JSON.stringify(event));
        }
    }
}

matchEvents.on("chat", broadcastChat);

function broadcastCommentary(event) {

    for (const socket of wss.clients) {

        if (
            socket.readyState === WebSocket.OPEN &&
            socket.matchId === event.matchId
        ) {

            if (socket.bufferedAmount > 1024 * 1024) {

                socket.close(1013, "Client too slow");

                continue;
            }

            socket.send(JSON.stringify(event));
        }
    }
}

matchEvents.on(
    "commentary",
    broadcastCommentary
);

    const heartbeat = setInterval(() => {
        for (const socket of wss.clients) {
            if (!socket.isAlive) {
                socket.terminate();
                continue;
            }

            socket.isAlive = false;
            socket.ping();
        }
    }, 30000);

   wss.on("close", () => {

    clearInterval(heartbeat);

    matchEvents.off("ball", broadcast);

    matchEvents.off(
        "leaderboard",
        broadcastLeaderboard
    );

    matchEvents.off("chat", broadcastChat);

    matchEvents.off(
    "commentary",
    broadcastCommentary
);
});

    console.log("WebSocket server initialized");

    return wss;
}

module.exports = { initializeWebSocket };