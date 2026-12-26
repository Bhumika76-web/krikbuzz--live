import { BarChart3 } from "lucide-react";

export default function Scorecard({ match, balls }) {

    const inningsBalls = balls.filter(

        (ball) =>
            ball.match_cycle === match.match_cycle &&
            ball.innings === match.innings
    );

    const batting = new Map();
    const bowling = new Map();

    for (const ball of inningsBalls) {

        if (!batting.has(ball.batsman)) {

            batting.set(ball.batsman, {

                player: ball.batsman,
                runs: 0,
                balls: 0,
                fours: 0,
                sixes: 0,
                out: false
            });
        }

        const batter = batting.get(ball.batsman);

        batter.runs += ball.runs;

        if (ball.extra_type !== "wide") {

            batter.balls++;
        }

        if (ball.runs === 4) batter.fours++;

        if (ball.runs === 6) batter.sixes++;

        if (ball.is_wicket) batter.out = true;

        if (!bowling.has(ball.bowler)) {

            bowling.set(ball.bowler, {

                player: ball.bowler,
                balls: 0,
                runs: 0,
                wickets: 0
            });
        }

        const bowler = bowling.get(ball.bowler);

        bowler.runs += ball.runs + ball.extras;

        if (ball.is_legal) bowler.balls++;

        if (ball.is_wicket) bowler.wickets++;
    }

    const battingRows = [...batting.values()];

    const bowlingRows = [...bowling.values()];

    return (

        <section className="bg-panel border border-border rounded-2xl overflow-hidden">

            <div className="p-5 border-b border-border">

                <h2 className="font-bold flex items-center gap-2">

                    <BarChart3 size={19} className="text-primary" />

                    Live scorecard

                </h2>

                <p className="text-xs text-muted mt-1">

                    {match.battingTeam} · Innings {match.innings}

                </p>

            </div>

            <div className="p-5">

                <h3 className="text-sm font-semibold mb-4">

                    Batting

                </h3>

                <div className="overflow-x-auto">

                    <table className="w-full text-sm whitespace-nowrap">

                        <thead className="text-muted text-xs">

                            <tr className="border-b border-border">

                                <th className="text-left py-3 pr-4">Batter</th>
                                <th className="text-right px-2">R</th>
                                <th className="text-right px-2">B</th>
                                <th className="text-right px-2">4s</th>
                                <th className="text-right px-2">6s</th>
                                <th className="text-right pl-2">SR</th>

                            </tr>

                        </thead>

                        <tbody>

                            {battingRows.map((player) => (

                                <tr
                                    key={player.player}
                                    className="border-b border-border/60"
                                >

                                    <td className="py-4 pr-4">

                                        <p className="font-medium">

                                            {player.player}

                                        </p>

                                        <p className="text-xs text-muted mt-1">

                                            {player.out ? "Out" : "Not out"}

                                        </p>

                                    </td>

                                    <td className="text-right px-2 font-bold">

                                        {player.runs}

                                    </td>

                                    <td className="text-right px-2">

                                        {player.balls}

                                    </td>

                                    <td className="text-right px-2">

                                        {player.fours}

                                    </td>

                                    <td className="text-right px-2">

                                        {player.sixes}

                                    </td>

                                    <td className="text-right pl-2">

                                        {player.balls

                                            ? (player.runs * 100 / player.balls).toFixed(1)

                                            : "0.0"}

                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                    {!battingRows.length && (

                        <p className="text-muted text-sm py-5">

                            Batting statistics are not available yet.

                        </p>
                    )}

                </div>

                <h3 className="text-sm font-semibold mt-8 mb-4">

                    Bowling

                </h3>

                <div className="overflow-x-auto">

                    <table className="w-full text-sm whitespace-nowrap">

                        <thead className="text-muted text-xs">

                            <tr className="border-b border-border">

                                <th className="text-left py-3 pr-4">Bowler</th>
                                <th className="text-right px-2">O</th>
                                <th className="text-right px-2">R</th>
                                <th className="text-right px-2">W</th>
                                <th className="text-right pl-2">ECO</th>

                            </tr>

                        </thead>

                        <tbody>

                            {bowlingRows.map((player) => (

                                <tr
                                    key={player.player}
                                    className="border-b border-border/60"
                                >

                                    <td className="py-4 pr-4 font-medium">

                                        {player.player}

                                    </td>

                                    <td className="text-right px-2">

                                        {Math.floor(player.balls / 6)}.{player.balls % 6}

                                    </td>

                                    <td className="text-right px-2">

                                        {player.runs}

                                    </td>

                                    <td className="text-right px-2 text-primary font-bold">

                                        {player.wickets}

                                    </td>

                                    <td className="text-right pl-2">

                                        {player.balls

                                            ? (player.runs * 6 / player.balls).toFixed(2)

                                            : "—"}

                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                    {!bowlingRows.length && (

                        <p className="text-muted text-sm py-5">

                            Bowling statistics are not available yet.

                        </p>
                    )}

                </div>

            </div>

        </section>
    );
}