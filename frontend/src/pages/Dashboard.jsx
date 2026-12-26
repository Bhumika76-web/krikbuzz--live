import { useState } from "react";

import {
    Radio,
    LoaderCircle,
    AlertCircle,
    WifiOff
} from "lucide-react";

import Navbar from "../components/layout/Navbar";

import LiveScoreCard from "../components/match/LiveScoreCard";
import Commentary from "../components/match/Commentary";
import Scorecard from "../components/match/Scorecard";
import MatchInsights from "../components/match/MatchInsights";
import AdminControls from "../components/match/AdminControls";

import PredictionPanel from "../components/predictions/PredictionPanel";
import Leaderboard from "../components/predictions/Leaderboard";

import LiveChat from "../components/chat/LiveChat";
import AskAI from "../components/ai/AskAI";

import useLiveMatch from "../hooks/useLiveMatch";
import useAuth from "../hooks/useAuth";

const tabs = [
    { id: "commentary", label: "Commentary" },
    { id: "scorecard", label: "Scorecard" },
    { id: "chat", label: "Fan zone" }
];

export default function Dashboard() {

    const {
        match,
        balls,
        connection,
        loading,
        error,
        leaderboardEvent,
        chatEvents,
        connectionVersion
    } = useLiveMatch("demo");

    const { sessionError } = useAuth();

    const [activeTab, setActiveTab] = useState("commentary");

    return (

        <main className="min-h-screen bg-background">

            <Navbar connection={connection} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">

                <section className="mb-8">

                    <div className="flex items-center gap-2 text-primary text-xs font-bold tracking-widest">

                        <Radio size={15} />

                        THE LIVE EXPERIENCE

                    </div>

                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-4">

                        The game never stops.

                    </h1>

                    <p className="text-muted text-sm sm:text-base mt-3">

                        Your front-row seat to every delivery.

                    </p>

                </section>

                {sessionError && (

                    <p role="alert" className="text-amber-300 text-sm mb-5">

                        {sessionError}

                    </p>
                )}

                {connection !== "connected" && (

                    <div
                        role="status"
                        className="mb-5 flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-amber-300 text-sm"
                    >

                        <WifiOff size={18} className="shrink-0" />

                        {connection === "connecting"

                            ? "Connecting to live match..."

                            : "Live connection interrupted. Reconnecting automatically..."}

                    </div>
                )}

                {error && (

                    <div
                        role="alert"
                        className="mb-5 flex items-center gap-3 bg-live/10 border border-live/20 rounded-xl p-4 text-rose-300 text-sm"
                    >

                        <AlertCircle size={18} className="shrink-0" />

                        {error}

                    </div>
                )}

                {loading && !match && (

                    <div className="py-24 flex justify-center items-center gap-3 text-muted">

                        <LoaderCircle className="animate-spin text-primary" />

                        Loading match centre...

                    </div>
                )}

                {!loading && !match && !error && (

                    <p className="py-12 text-center text-muted">

                        No live match is available.

                    </p>
                )}

                {match && (

                    <>

                        <LiveScoreCard
                            match={match}
                            balls={balls}
                        />

                        <div className="grid lg:grid-cols-3 gap-6 mt-7">

                            <section className="lg:col-span-2 min-w-0">

                                <div className="flex items-center gap-1 sm:gap-2 border-b border-border mb-5 overflow-x-auto">

                                    {tabs.map((tab) => (

                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            aria-pressed={activeTab === tab.id}
                                            className={`px-3 sm:px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                                                activeTab === tab.id
                                                    ? "border-primary text-primary"
                                                    : "border-transparent text-muted hover:text-white"
                                            }`}
                                        >

                                            {tab.label}

                                        </button>
                                    ))}

                                </div>

                                {activeTab === "commentary" && (

                                    <Commentary balls={balls} />
                                )}

                                {activeTab === "scorecard" && (

                                    <Scorecard
                                        match={match}
                                        balls={balls}
                                    />
                                )}

                                <div hidden={activeTab !== "chat"}>

                                    <LiveChat
                                        matchId={match.id}
                                        chatEvents={chatEvents}
                                        connectionVersion={connectionVersion}
                                    />

                                </div>

                                <div className="mt-6">

                                    <AskAI matchId={match.id} />

                                </div>

                            </section>

                            <aside className="space-y-5 min-w-0">

                                <PredictionPanel
                                    match={match}
                                    connection={connection}
                                />

                                <Leaderboard
                                    matchId={match.id}
                                    leaderboardEvent={leaderboardEvent}
                                    connectionVersion={connectionVersion}
                                />

                                <MatchInsights
                                    match={match}
                                    balls={balls}
                                />

                                <AdminControls matchId={match.id} />

                            </aside>

                        </div>

                    </>
                )}

                <footer className="border-t border-border mt-12 pt-6 pb-4 flex justify-between flex-wrap gap-3 text-xs text-muted">

                    <p>Krikbuzz Live · Every ball. Every moment.</p>

                    <p>Simulated cricket · Real-time technology</p>

                </footer>

            </div>

        </main>
    );
}