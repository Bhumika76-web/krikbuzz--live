import { useEffect, useState } from "react";
import { healthAPI, matchAPI, getErrorMessage } from "./services/api";

function App() {

    const [status, setStatus] = useState("Connecting");
    const [matches, setMatches] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        async function connectBackend() {

            try {

                const health = await healthAPI.check();

                const response = await matchAPI.getMatches();

                if (!active) return;

                setStatus(
                    health.data.status === "ok"
                        ? "Connected"
                        : "Unavailable"
                );

                setMatches(response.data.matches || []);

            } catch (err) {

                if (!active) return;

                setStatus("Disconnected");
                setError(getErrorMessage(err));
            }
        }

        connectBackend();

        return () => {
            active = false;
        };

    }, []);

    return (

        <main className="min-h-screen bg-background text-white flex items-center justify-center p-6">

            <section className="w-full max-w-2xl">

                <p className="text-primary text-xs font-semibold tracking-widest mb-3">
                    EVERY BALL. EVERY MOMENT.
                </p>

                <h1 className="text-4xl sm:text-6xl font-black tracking-tight">
                    krikbuzz
                    <span className="text-primary">
                        live.
                    </span>
                </h1>

                <p className="text-muted mt-4">
                    Your intelligent live cricket match centre.
                </p>

                <div className="mt-8 bg-panel border border-border rounded-2xl p-6">

                    <div className="flex items-center justify-between gap-3">

                        <h2 className="font-semibold">
                            Backend connection
                        </h2>

                        <span className={
                            status === "Connected"
                                ? "text-primary"
                                : status === "Disconnected"
                                    ? "text-live"
                                    : "text-muted"
                        }>
                            ● {status}
                        </span>

                    </div>

                    {error && (
                        <p role="alert" className="text-live mt-4">
                            {error}
                        </p>
                    )}

                    {matches.map((match) => (

                        <article
                            key={match.id}
                            className="mt-6 bg-background rounded-xl border border-border p-5"
                        >

                            <p className="text-xs text-live font-bold uppercase">
                                {match.status}
                            </p>

                            <h3 className="text-xl font-bold mt-2">
                                {match.team_a} vs {match.team_b}
                            </h3>

                            <p className="text-muted mt-4 text-sm">
                                {match.battingTeam}
                            </p>

                            <div className="flex items-end gap-3">

                                <span className="text-4xl font-bold">
                                    {match.runs}/{match.wickets}
                                </span>

                                <span className="text-muted pb-1">
                                    ({match.overs} ov)
                                </span>

                            </div>

                            <p className="text-sm text-primary mt-3">
                                Run rate: {match.runRate}
                            </p>

                        </article>

                    ))}

                </div>

                <p className="text-xs text-muted mt-6">
                    React · Tailwind CSS · Express · PostgreSQL
                </p>

            </section>

        </main>
    );
}

export default App;