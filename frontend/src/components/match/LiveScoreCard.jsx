import { Radio, Activity } from "lucide-react";

import {
    formatTeam,
    getTeamFlag,
    getBallLabel,
    getBallColor
} from "../../utils/cricket";

export default function LiveScoreCard({ match, balls }) {

    const recentBalls = balls.filter(

        (ball) =>
            ball.match_cycle === match.match_cycle &&
            ball.innings === match.innings

    ).slice(-6);

    const teams = [match.team_a, match.team_b];

    const isCompleted = match.status === "completed";

    const ballsRemaining = Math.max(
        0,
        120 - match.legal_balls
    );

    const runsRequired = match.target

        ? Math.max(0, match.target - match.runs)

        : null;

    return (

        <section className="relative overflow-hidden rounded-3xl border border-border bg-panel p-5 sm:p-8">

            <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

            <div className="relative">

                <div className="flex items-center justify-between gap-3 flex-wrap">

                    <div className="flex items-center gap-2">

                        <span className={
                            isCompleted
                                ? "text-muted"
                                : "text-live"
                        }>

                            <Radio size={17} />

                        </span>

                        <span className="text-xs font-bold uppercase tracking-widest">

                            {match.status}

                        </span>

                    </div>

                    <span className="text-xs text-muted">

                        T20 · Simulated match #{match.match_cycle}

                    </span>

                </div>

                <div className="grid grid-cols-2 gap-4 mt-8">

                    {teams.map((team, index) => {

                        const batting =
                            team === match.battingTeam;

                        const firstInnings =
                            match.innings === 2 && index === 0;

                        return (

                            <div key={team}>

                                <div className="flex items-center gap-2 sm:gap-3">

                                    <span className="text-3xl sm:text-4xl">

                                        {getTeamFlag(team)}

                                    </span>

                                    <span className="text-lg sm:text-2xl font-bold">

                                        {formatTeam(team)}

                                    </span>

                                </div>

                                <p className="text-muted text-xs mt-2">

                                    {team}

                                </p>

                                <div className="mt-4">

                                    {batting ? (

                                        <>

                                            <p className="text-4xl sm:text-6xl font-black tracking-tight">

                                                {match.runs}/{match.wickets}

                                            </p>

                                            <p className="text-muted mt-2 text-sm">

                                                {match.overs} overs

                                            </p>

                                        </>

                                    ) : firstInnings ? (

                                        <>

                                            <p className="text-4xl sm:text-6xl font-black tracking-tight">

                                                {match.first_innings_score}

                                            </p>

                                            <p className="text-muted mt-2 text-sm">

                                                First innings

                                            </p>

                                        </>

                                    ) : (

                                        <p className="text-xl sm:text-3xl text-muted font-semibold">

                                            Yet to bat

                                        </p>
                                    )}

                                </div>

                            </div>
                        );
                    })}

                </div>

                <div className="mt-7 border-t border-border pt-5">

                    {isCompleted && match.result ? (

                        <p className="text-primary font-semibold">

                            {match.result}

                        </p>

                    ) : runsRequired !== null ? (

                        <p className="text-primary font-semibold text-sm sm:text-base">

                            {match.battingTeam} need {runsRequired} runs from {ballsRemaining} balls

                        </p>

                    ) : (

                        <p className="text-primary text-sm font-semibold">

                            {match.battingTeam} batting · Innings {match.innings}

                        </p>
                    )}

                </div>

                <div className="grid grid-cols-2 gap-3 mt-5">

                    <div className="bg-background/70 border border-border rounded-xl p-4">

                        <p className="text-xs text-muted">

                            Current run rate

                        </p>

                        <p className="text-2xl font-bold mt-1">

                            {Number(match.runRate || 0).toFixed(2)}

                        </p>

                    </div>

                    <div className="bg-background/70 border border-border rounded-xl p-4">

                        <p className="text-xs text-muted">

                            Required run rate

                        </p>

                        <p className="text-2xl font-bold mt-1">

                            {runsRequired !== null && ballsRemaining > 0

                                ? (runsRequired * 6 / ballsRemaining).toFixed(2)

                                : "—"}

                        </p>

                    </div>

                </div>

                <div className="flex items-center justify-between flex-wrap gap-4 mt-6">

                    <div className="flex items-center gap-2 text-muted text-xs">

                        <Activity size={15} />

                        Recent deliveries

                    </div>

                    <div className="flex gap-2">

                        {recentBalls.map((ball) => (

                            <span
                                key={ball.seq}
                                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border grid place-items-center font-bold text-xs ${getBallColor(ball)}`}
                            >

                                {getBallLabel(ball)}

                            </span>
                        ))}

                    </div>

                </div>

            </div>

        </section>
    );
}