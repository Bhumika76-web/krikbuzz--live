import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Target,
    Lock,
    Trophy,
    CheckCircle2,
    LoaderCircle
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import {
    predictionAPI,
    getErrorMessage
} from "../../services/api";

const buckets = [
    { value: "0-5", label: "0–5", description: "Quiet over" },
    { value: "6-10", label: "6–10", description: "Steady scoring" },
    { value: "11+", label: "11+", description: "Big over" }
];

export default function PredictionPanel({ match, connection }) {

    const { user } = useAuth();

    const [selected, setSelected] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submittedKey, setSubmittedKey] = useState("");

    // Predict the next upcoming over, not an over
    // that may already have started.
    const nextOver = Math.floor(match.legal_balls / 6) + 2;

    const predictionKey =
        `${match.match_cycle}-${match.innings}-${nextOver}-${user?.id}`;

    const alreadySubmitted = submittedKey === predictionKey;

    const unavailable =
        nextOver > 20 ||
        match.status !== "live" ||
        match.wickets >= 10 ||
        match.legal_balls >= 120;

    async function handleSubmit() {

        if (!user || user.role !== "fan") return;

        if (!selected || unavailable || alreadySubmitted) return;

        setSubmitting(true);
        setError("");
        setSuccess("");

        try {

            await predictionAPI.submit(match.id, {
                innings: match.innings,
                over: nextOver,
                bucket: selected
            });

            setSubmittedKey(predictionKey);

            setSuccess(
                `Prediction submitted for over ${nextOver}: ${selected} runs.`
            );

        } catch (err) {

            setError(getErrorMessage(err));

        } finally {

            setSubmitting(false);
        }
    }

    return (

        <section className="bg-panel border border-border rounded-2xl p-5">

            <div className="flex items-center justify-between gap-2">

                <h2 className="flex items-center gap-2 font-bold">

                    <Target size={20} className="text-primary" />

                    Predict the over

                </h2>

                <span className={`text-xs font-bold ${
                    unavailable ? "text-muted" : "text-primary"
                }`}>

                    {unavailable ? "CLOSED" : "OPEN"}

                </span>

            </div>

            <p className="text-muted text-sm mt-3">

                How many runs will be scored in the upcoming over?

            </p>

            {!unavailable && (

                <div className="bg-background border border-border rounded-xl p-3 mt-4 text-sm">

                    Innings {match.innings} · Over {nextOver}

                </div>
            )}

            <div className="grid grid-cols-3 gap-2 mt-4">

                {buckets.map((bucket) => (

                    <button
                        key={bucket.value}
                        type="button"
                        aria-pressed={selected === bucket.value}
                        disabled={unavailable || submitting || alreadySubmitted}
                        onClick={() => {
                            setSelected(bucket.value);
                            setError("");
                        }}
                        className={`rounded-xl border px-2 py-4 transition-colors ${
                            selected === bucket.value
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-background hover:border-primary/50"
                        }`}
                    >

                        <p className="text-xl font-black">

                            {bucket.label}

                        </p>

                        <p className="text-[10px] text-muted mt-1">

                            {bucket.description}

                        </p>

                    </button>
                ))}

            </div>

            {error && (

                <p role="alert" className="text-rose-300 text-xs mt-4">

                    {error}

                </p>
            )}

            {success && (

                <div
                    role="status"
                    className="flex items-start gap-2 text-primary text-xs mt-4"
                >

                    <CheckCircle2 size={16} className="shrink-0" />

                    {success}

                </div>
            )}

            {!user ? (

                <Link
                    to="/login"
                    className="mt-5 flex items-center justify-center gap-2 bg-primary text-background font-bold rounded-xl py-3 text-sm"
                >

                    <Lock size={16} />

                    Sign in to predict

                </Link>

            ) : user.role !== "fan" ? (

                <p className="text-muted text-xs mt-5">

                    Predictions are available to fan accounts only.

                </p>

            ) : (

                <button
                    onClick={handleSubmit}
                    disabled={
                        !selected ||
                        submitting ||
                        unavailable ||
                        alreadySubmitted ||
                        connection !== "connected"
                    }
                    className="mt-5 w-full bg-primary hover:bg-primary-hover text-background font-bold rounded-xl py-3 text-sm flex items-center justify-center gap-2"
                >

                    {submitting && (

                        <LoaderCircle size={16} className="animate-spin" />
                    )}

                    {submitting
                        ? "Submitting..."
                        : alreadySubmitted
                            ? "Prediction submitted"
                            : unavailable
                                ? "Predictions closed"
                                : "Submit prediction"}

                </button>
            )}

            <div className="border-t border-border mt-5 pt-4 flex items-center gap-2 text-muted text-xs">

                <Trophy size={16} className="text-amber-400 shrink-0" />

                Correct: +10 pts · Adjacent: +3 pts

            </div>

        </section>
    );
}