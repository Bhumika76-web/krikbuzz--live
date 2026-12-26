import {
    Radio,
    Sparkles,
    MessageSquare
} from "lucide-react";

import {
    getBallLabel,
    getBallColor
} from "../../utils/cricket";

export default function Commentary({ balls }) {

    const recentBalls = balls.slice(-40).reverse();

    return (

        <section className="bg-panel border border-border rounded-2xl overflow-hidden">

            <div className="p-5 border-b border-border flex items-center justify-between gap-3">

                <div>

                    <h2 className="font-bold flex items-center gap-2">

                        <MessageSquare size={19} className="text-primary" />

                        Ball-by-ball commentary

                    </h2>

                    <p className="text-muted text-xs mt-1">

                        Real-time updates from the match

                    </p>

                </div>

                <Radio size={19} className="text-primary" />

            </div>

            {recentBalls.length === 0 ? (

                <div className="p-10 text-center text-muted text-sm">

                    Waiting for the next delivery...

                </div>

            ) : (

                <div className="max-h-160 overflow-y-auto divide-y divide-border">

                    {recentBalls.map((ball) => (

                        <article
                            key={ball.seq}
                            className="flex gap-4 p-4 sm:p-5 hover:bg-background/30 transition-colors"
                        >

                            <div className="shrink-0">

                                <div className={`w-10 h-10 rounded-full border grid place-items-center font-bold ${getBallColor(ball)}`}>

                                    {getBallLabel(ball)}

                                </div>

                            </div>

                            <div className="flex-1 min-w-0">

                                <div className="flex items-center justify-between flex-wrap gap-2">

                                    <span className="text-xs font-bold text-muted">

                                        {ball.over_number}.{ball.ball_number}

                                        {" · Innings "}

                                        {ball.innings}

                                    </span>

                                    <span className="text-xs text-muted">

                                        #{ball.seq}

                                    </span>

                                </div>

                                <p className="text-sm font-medium mt-2 leading-relaxed">

                                    {ball.ai_commentary ||
                                        ball.commentary ||
                                        `${ball.bowler} to ${ball.batsman}`}

                                </p>

                                {ball.ai_commentary && (

                                    <span className="inline-flex items-center gap-1 text-ai text-xs mt-2">

                                        <Sparkles size={13} />

                                        AI-assisted commentary

                                    </span>
                                )}

                                <p className="text-muted text-xs mt-2">

                                    Score: {ball.score_after}/{ball.wickets_after}

                                </p>

                            </div>

                        </article>
                    ))}

                </div>
            )}

        </section>
    );
}