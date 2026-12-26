import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    Activity,
    LogOut,
    ShieldCheck,
    Radio,
    LoaderCircle
} from "lucide-react";

import useAuth from "../hooks/useAuth";

import {
    matchAPI,
    getErrorMessage
} from "../services/api";

export default function Dashboard() {

    const {
        user,
        logout,
        isAdmin,
        loading: authLoading,
        sessionError
    } = useAuth();

    const [matches, setMatches] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        async function fetchMatches() {

            try {

                const response = await matchAPI.getMatches();

                if (active) {

                    setMatches(response.data.matches || []);
                }

            } catch (err) {

                if (active) {

                    setError(getErrorMessage(err));
                }

            } finally {

                if (active) setLoading(false);
            }
        }

        fetchMatches();

        return () => {
            active = false;
        };

    }, []);

    return (

        <main className="min-h-screen bg-background">

            <header className="border-b border-border bg-surface">

                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4 flex-wrap">

                    <Link
                        to="/"
                        className="flex items-center gap-2"
                    >

                        <div className="bg-primary text-background p-2 rounded-lg">

                            <Activity size={22} />

                        </div>

                        <span className="text-xl font-black">

                            krikbuzz<span className="text-primary">live.</span>

                        </span>

                    </Link>

                    <div className="flex items-center gap-3">

                        {authLoading ? (

                            <span className="text-muted text-sm">
                                Loading session...
                            </span>

                        ) : user ? (

                            <>

                                {isAdmin && (

                                    <span className="flex items-center gap-1 text-ai text-xs">

                                        <ShieldCheck size={16} />

                                        Admin

                                    </span>
                                )}

                                <span className="text-sm max-w-36 truncate">

                                    {user.name}

                                </span>

                                <button
                                    onClick={logout}
                                    className="border border-border hover:bg-panel rounded-lg px-3 py-2 flex items-center gap-2 text-sm"
                                >

                                    <LogOut size={16} />

                                    Logout

                                </button>

                            </>

                        ) : (

                            <>

                                <Link
                                    to="/login"
                                    className="text-sm text-muted hover:text-white"
                                >
                                    Sign in
                                </Link>

                                <Link
                                    to="/signup"
                                    className="bg-primary text-background px-4 py-2 rounded-lg text-sm font-bold"
                                >
                                    Join now
                                </Link>

                            </>
                        )}

                    </div>

                </div>

            </header>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

                <p className="flex items-center gap-2 text-primary text-xs font-bold tracking-widest">

                    <Radio size={16} />

                    MATCH CENTRE

                </p>

                <h1 className="text-4xl font-black mt-4">

                    Cricket. Uninterrupted.

                </h1>

                <p className="text-muted mt-3">

                    Follow the action, one ball at a time.

                </p>

                {sessionError && (

                    <p
                        role="alert"
                        className="text-amber-300 mt-5 text-sm"
                    >
                        {sessionError}
                    </p>
                )}

                {loading && (

                    <div className="flex items-center gap-3 text-muted mt-8">

                        <LoaderCircle className="animate-spin" />

                        Loading matches...

                    </div>
                )}

                {error && (

                    <p role="alert" className="text-live mt-8">
                        {error}
                    </p>
                )}

                {!loading && !error && matches.length === 0 && (

                    <p className="text-muted mt-8">
                        No matches available right now.
                    </p>
                )}

                <div className="grid md:grid-cols-2 gap-5 mt-8">

                    {matches.map((match) => (

                        <article
                            key={match.id}
                            className="bg-panel border border-border rounded-2xl p-6"
                        >

                            <div className="flex items-center justify-between">

                                <span className="text-live text-xs font-bold uppercase">

                                    ● {match.status}

                                </span>

                                <span className="text-muted text-xs">

                                    T20 · Simulated match

                                </span>

                            </div>

                            <h2 className="text-xl font-bold mt-5">

                                {match.team_a} vs {match.team_b}

                            </h2>

                            <p className="text-muted text-sm mt-5">

                                {match.battingTeam}

                            </p>

                            <div className="flex items-end gap-3 mt-1">

                                <span className="text-5xl font-black">

                                    {match.runs}/{match.wickets}

                                </span>

                                <span className="text-muted pb-1">

                                    ({match.overs} ov)

                                </span>

                            </div>

                            <div className="border-t border-border mt-5 pt-4 flex justify-between text-sm">

                                <span className="text-muted">
                                    Current run rate
                                </span>

                                <span className="text-primary font-bold">
                                    {match.runRate}
                                </span>

                            </div>

                        </article>
                    ))}

                </div>

            </section>

        </main>
    );
}