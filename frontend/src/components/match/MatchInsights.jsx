import {
    Activity,
    Target,
    TrendingUp,
    Zap
} from "lucide-react";

export default function MatchInsights({ match, balls }) {

    const progress = Math.min(
        100,
        match.legal_balls / 120 * 100
    );

    const currentBalls = balls.filter(

        (ball) =>
            ball.match_cycle === match.match_cycle &&
            ball.innings === match.innings
    );

    const fours = currentBalls.filter(
        (ball) => ball.runs === 4
    ).length;

    const sixes = currentBalls.filter(
        (ball) => ball.runs === 6
    ).length;

    const extras = currentBalls.reduce(
        (total, ball) => total + ball.extras,
        0
    );

    return (

        <section className="bg-panel border border-border rounded-2xl p-5">

            <h2 className="font-bold flex items-center gap-2">

                <Activity size={19} className="text-primary" />

                Match insights

            </h2>

            <div className="mt-6">

                <div className="flex items-center justify-between text-xs">

                    <span className="text-muted">

                        Innings progress

                    </span>

                    <span className="font-semibold">

                        {progress.toFixed(0)}%

                    </span>

                </div>

                <div className="mt-3 h-2 rounded-full bg-background overflow-hidden">

                    <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />

                </div>

                <p className="text-xs text-muted mt-2">

                    {match.legal_balls} of 120 legal balls

                </p>

            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">

                {[
                    {
                        label: "Fours",
                        value: fours,
                        icon: TrendingUp
                    },
                    {
                        label: "Sixes",
                        value: sixes,
                        icon: Zap
                    },
                    {
                        label: "Extras",
                        value: extras,
                        icon: Activity
                    },
                    {
                        label: "Wickets",
                        value: match.wickets,
                        icon: Target
                    }

                ].map((item) => {

                    const Icon = item.icon;

                    return (

                        <div
                            key={item.label}
                            className="bg-background rounded-xl border border-border p-4"
                        >

                            <Icon
                                size={17}
                                className="text-primary mb-3"
                            />

                            <p className="text-2xl font-bold">

                                {item.value}

                            </p>

                            <p className="text-xs text-muted mt-1">

                                {item.label}

                            </p>

                        </div>
                    );
                })}

            </div>

        </section>
    );
}