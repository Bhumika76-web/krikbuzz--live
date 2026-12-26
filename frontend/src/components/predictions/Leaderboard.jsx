import { useEffect, useState } from "react";

import {
    Trophy,
    Medal,
    LoaderCircle
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import {
    predictionAPI,
    getErrorMessage
} from "../../services/api";

export default function Leaderboard({
    matchId,
    leaderboardEvent,
    connectionVersion
}) {

    const { user } = useAuth();

    const [snapshot, setSnapshot] = useState({
        version: -1,
        event: null,
        rows: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        async function loadLeaderboard() {

            try {

                const response =
                    await predictionAPI.getLeaderboard(matchId);

                if (!active) return;

                setSnapshot({
                    version: connectionVersion,
                    event: leaderboardEvent,
                    rows: response.data.leaderboard || []
                });

                setError("");

            } catch (err) {

                if (active) setError(getErrorMessage(err));

            } finally {

                if (active) setLoading(false);
            }
        }

        loadLeaderboard();

        return () => {
            active = false;
        };

    }, [matchId, connectionVersion, leaderboardEvent]);

    const rows =
        leaderboardEvent &&
        snapshot.event !== leaderboardEvent

            ? leaderboardEvent.leaderboard || []

            : snapshot.rows;

    return (

        <section className="bg-panel border border-border rounded-2xl p-5">

            <div className="flex items-center justify-between">

                <h2 className="font-bold flex items-center gap-2">

                    <Trophy size={20} className="text-amber-400" />

                    Leaderboard

                </h2>

                <span className="text-primary text-xs">

                    ● Live

                </span>

            </div>

            <p className="text-muted text-xs mt-2">

                All-time fan prediction rankings

            </p>

            {loading && rows.length === 0 && (

                <LoaderCircle
                    size={22}
                    className="animate-spin text-primary mx-auto my-8"
                />
            )}

            {error && (

                <p role="alert" className="text-rose-300 text-xs mt-4">

                    {error}

                </p>
            )}

            {!loading && rows.length === 0 && (

                <div className="text-center py-8">

                    <Trophy
                        size={32}
                        className="mx-auto text-muted mb-3"
                    />

                    <p className="text-sm text-muted">

                        No rankings yet. Make your first prediction!

                    </p>

                </div>
            )}

            <div className="divide-y divide-border mt-4 max-h-96 overflow-y-auto">

                {rows.map((player, index) => (

                    <div
                        key={player.user_id ?? player.id ?? player.rank}
                        className={`flex items-center gap-3 py-3 ${
                            user?.id === (player.user_id ?? player.id)
                                ? "bg-primary/5"
                                : ""
                        }`}
                    >

                        <div className="w-7 shrink-0 text-center">

                            {index < 3 ? (

                                <Medal
                                    size={20}
                                    className={
                                        index === 0
                                            ? "text-amber-400"
                                            : index === 1
                                                ? "text-slate-300"
                                                : "text-orange-400"
                                    }
                                />

                            ) : (

                                <span className="text-muted text-xs">

                                    #{player.rank ?? index + 1}

                                </span>
                            )}

                        </div>

                        <div className="w-9 h-9 shrink-0 rounded-full bg-background border border-border grid place-items-center text-primary font-bold">

                            {player.name?.charAt(0).toUpperCase() || "F"}

                        </div>

                        <div className="flex-1 min-w-0">

                            <p className="text-sm font-medium truncate">

                                {player.name}

                            </p>

                            <p className="text-xs text-muted">

                                {player.correct_predictions ?? 0} correct

                            </p>

                        </div>

                        <p className="text-primary font-bold text-sm whitespace-nowrap">

                            {player.points} pts

                        </p>

                    </div>
                ))}

            </div>

        </section>
    );
}