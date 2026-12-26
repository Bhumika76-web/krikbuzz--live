import { useEffect, useState } from "react";

import {
    matchAPI,
    WS_URL,
    getErrorMessage
} from "../services/api";

export default function useLiveMatch(matchId = "demo") {

    const [match, setMatch] = useState(null);
    const [balls, setBalls] = useState([]);
    const [connection, setConnection] = useState("connecting");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [leaderboardEvent, setLeaderboardEvent] = useState(null);

const [chatEvents, setChatEvents] = useState([]);

const [connectionVersion, setConnectionVersion] = useState(0);

    useEffect(() => {

        let active = true;
        let socket = null;
        let reconnectTimer = null;
        let attempts = 0;
        let lastSeq = null;

        function scheduleReconnect() {

            if (!active) return;

            clearTimeout(reconnectTimer);

            setConnection("reconnecting");

            const delay = Math.min(
                1000 * 2 ** attempts,
                10000
            );

            attempts++;

            reconnectTimer = setTimeout(connect, delay);
        }

        async function connect() {

            if (!active) return;

            try {

                const response = await matchAPI.getMatches();

                if (!active) return;

                const currentMatch = response.data.matches.find(
                    (item) => item.id === matchId
                );

                if (!currentMatch) {

                    setError("Match not found.");
                    setLoading(false);
                    setConnection("disconnected");
                    return;
                }

                setMatch(currentMatch);

                // Load bounded recent history on the first connection.
// Reconnect using the exact last received sequence.
if (lastSeq === null) {

    lastSeq = Math.max(
        0,
        currentMatch.current_seq - 1000
    );
}

                const url = new URL(WS_URL);

                url.searchParams.set("matchId", matchId);
                url.searchParams.set("since", String(lastSeq));

                socket = new WebSocket(url.toString());

                socket.onopen = () => {

                    if (!active) return;

                    attempts = 0;

                    setConnection("connected");
                    setConnectionVersion((previous) => previous + 1);
                    setError("");
                    setLoading(false);
                };

                socket.onmessage = (event) => {

                    if (!active) return;

                    let data;

                    try {

                        data = JSON.parse(event.data);

                    } catch {

                        return;
                    }

                    if (data.type === "ball") {

                        if (!Number.isInteger(data.seq)) return;

                        // Ignore duplicate deliveries.
                        if (data.seq <= lastSeq) return;

                        // Recover missing deliveries by reconnecting.
                        if (data.seq !== lastSeq + 1) {

                            socket.close();
                            return;
                        }

                        lastSeq = data.seq;

                        setBalls((previous) => {

                            const updated = [...previous, data];

                            // Retain recent history for the dashboard.
                            return updated.slice(-1000);
                        });

                        setMatch((previous) => {

                            if (
                                previous &&
                                data.seq <= previous.current_seq
                            ) {

                                return previous;
                            }

                            if (data.match) {

                                return data.match;
                            }

                            return {

                                ...previous,

                                current_seq: data.seq,
                                match_cycle: data.match_cycle,
                                innings: data.innings,
                                runs: data.score,
                                wickets: data.wickets,
                                legal_balls: data.legal_balls_after,
                                overs: data.overs,
                                runRate: data.runRate,

                                battingTeam:
                                    data.innings === 1
                                        ? previous.team_a
                                        : previous.team_b
                            };
                        });
                    }

                    if (data.type === "leaderboard") {

    setLeaderboardEvent(data);
}

if (data.type === "chat" && data.message) {

    setChatEvents((previous) => {

        if (
            previous.some(
                (message) => message.id === data.message.id
            )
        ) {
            return previous;
        }

        return [...previous, data.message].slice(-100);
    });
}

                    if (data.type === "commentary") {

                        setBalls((previous) =>

                            previous.map((ball) =>

                                ball.seq === data.seq

                                    ? {
                                        ...ball,
                                        ai_commentary: data.commentary,
                                        ai_commentary_status: "generated"
                                    }

                                    : ball
                            )
                        );
                    }
                };

                socket.onerror = () => {

                    if (!active) return;

                    setConnection("reconnecting");
                };

                socket.onclose = () => {

                    if (!active) return;

                    scheduleReconnect();
                };

            } catch (err) {

                if (!active) return;

                setError(getErrorMessage(err));
                setLoading(false);

                scheduleReconnect();
            }
        }

        connect();

        return () => {

            active = false;

            clearTimeout(reconnectTimer);

            if (socket) {

                socket.onclose = null;
                socket.close();
            }
        };

    }, [matchId]);

    return {
    match,
    balls,
    connection,
    loading,
    error,
    leaderboardEvent,
    chatEvents,
    connectionVersion
};
}