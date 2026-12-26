import { useState } from "react";

import {
    ShieldCheck,
    Play,
    LoaderCircle
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import {
    matchAPI,
    getErrorMessage
} from "../../services/api";

export default function AdminControls({ matchId }) {

    const { isAdmin } = useAuth();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    if (!isAdmin) return null;

    async function simulateDelivery() {

        if (loading) return;

        setLoading(true);
        setError("");
        setSuccess("");

        try {

            const response = await matchAPI.simulate(matchId);

            const ball = response.data.ball;

            setSuccess(
                `Delivery simulated successfully. Sequence: ${ball.seq}`
            );

        } catch (err) {

            setError(getErrorMessage(err));

        } finally {

            setLoading(false);
        }
    }

    return (

        <section className="bg-panel border border-amber-500/25 rounded-2xl p-5">

            <h2 className="flex items-center gap-2 font-bold text-amber-300">

                <ShieldCheck size={20} />

                Administrator controls

            </h2>

            <p className="text-muted text-xs mt-3 leading-relaxed">

                Manually trigger a delivery for the live match.
                The automatic simulator continues independently.

            </p>

            <button
                onClick={simulateDelivery}
                disabled={loading}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-background font-bold rounded-xl py-3 text-sm"
            >

                {loading

                    ? <LoaderCircle size={17} className="animate-spin" />

                    : <Play size={17} />}

                {loading ? "Simulating..." : "Simulate next ball"}

            </button>

            {error && (

                <p role="alert" className="text-rose-300 text-xs mt-3">

                    {error}

                </p>
            )}

            {success && (

                <p role="status" className="text-primary text-xs mt-3">

                    {success}

                </p>
            )}

            <p className="text-muted text-[10px] mt-4">

                Restricted to authorized administrators.

            </p>

        </section>
    );
}