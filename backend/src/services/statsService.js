const pool = require("../db");

async function getMatchStats(matchId) {
    const client = await pool.connect();

    try {
        await client.query(
            "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY"
        );

        const matchResult = await client.query(
            "SELECT * FROM matches WHERE id = $1",
            [matchId]
        );

        if (matchResult.rows.length === 0) {
            const error = new Error("Match not found");
            error.status = 404;
            throw error;
        }

        const match = matchResult.rows[0];

        const params = [
            matchId,
            match.match_cycle,
            match.innings
        ];

        // Batting statistics
        const batting = await client.query(`
            SELECT
                batsman AS player,
                SUM(runs)::INTEGER AS runs,
                COUNT(*) FILTER (
                    WHERE is_legal = TRUE
                )::INTEGER AS balls,
                COUNT(*) FILTER (
                    WHERE runs = 4
                )::INTEGER AS fours,
                COUNT(*) FILTER (
                    WHERE runs = 6
                )::INTEGER AS sixes
            FROM balls
            WHERE match_id = $1
              AND match_cycle = $2
              AND innings = $3
            GROUP BY batsman
            ORDER BY runs DESC, player ASC
        `, params);

        // Bowling statistics
        const bowling = await client.query(`
            SELECT
                bowler AS player,
                SUM(runs + extras)::INTEGER
                    AS runs_conceded,
                COUNT(*) FILTER (
                    WHERE is_wicket = TRUE
                )::INTEGER AS wickets,
                COUNT(*) FILTER (
                    WHERE is_legal = TRUE
                )::INTEGER AS legal_balls
            FROM balls
            WHERE match_id = $1
              AND match_cycle = $2
              AND innings = $3
            GROUP BY bowler
            ORDER BY wickets DESC,
                     runs_conceded ASC
        `, params);

        // Over-by-over statistics
        const overs = await client.query(`
            SELECT
                over_number + 1 AS over,
                SUM(runs + extras)::INTEGER AS runs,
                COUNT(*) FILTER (
                    WHERE is_wicket = TRUE
                )::INTEGER AS wickets,
                COUNT(*) FILTER (
                    WHERE is_legal = TRUE
                )::INTEGER AS legal_balls
            FROM balls
            WHERE match_id = $1
              AND match_cycle = $2
              AND innings = $3
            GROUP BY over_number
            ORDER BY over_number
        `, params);

        // Recent deliveries
        const recentBalls = await client.query(`
            SELECT
                seq,
                over_number,
                ball_number,
                batsman,
                bowler,
                runs,
                extras,
                extra_type,
                is_wicket,
                is_legal,
                score_after,
                wickets_after
            FROM balls
            WHERE match_id = $1
              AND match_cycle = $2
              AND innings = $3
            ORDER BY seq DESC
            LIMIT 12
        `, params);

        const runRate = match.legal_balls > 0
            ? Number(
                (match.runs * 6 /
                    match.legal_balls).toFixed(2)
            )
            : 0;

        const target =
            match.innings === 2 &&
            match.first_innings_score !== null
                ? match.first_innings_score + 1
                : null;

        const ballsRemaining = Math.max(
            0,
            120 - match.legal_balls
        );

        const runsRequired = target !== null
            ? Math.max(0, target - match.runs)
            : null;

        const requiredRunRate =
            runsRequired !== null &&
            ballsRemaining > 0
                ? Number(
                    (runsRequired * 6 /
                        ballsRemaining).toFixed(2)
                )
                : null;

        const stats = {
            matchId: match.id,
            matchCycle: match.match_cycle,
            sequence: match.current_seq,
            status: match.status,

            teamA: match.team_a,
            teamB: match.team_b,

            innings: match.innings,

            battingTeam: match.innings === 1
                ? match.team_a
                : match.team_b,

            bowlingTeam: match.innings === 1
                ? match.team_b
                : match.team_a,

            score: {
                runs: match.runs,
                wickets: match.wickets,
                legalBalls: match.legal_balls,
                overs: `${Math.floor(
                    match.legal_balls / 6
                )}.${match.legal_balls % 6}`,
                runRate
            },

            chase: {
                target,
                runsRequired,
                ballsRemaining,
                requiredRunRate
            },

            firstInningsScore:
                match.first_innings_score,

            result: match.result,

            batting: batting.rows,
            bowling: bowling.rows,
            overs: overs.rows,

            recentBalls:
                recentBalls.rows.reverse()
        };

        await client.query("COMMIT");

        return stats;

    } catch (error) {

        try {
            await client.query("ROLLBACK");
        } catch (rollbackError) {
            console.error(
                "Stats rollback failed:",
                rollbackError.message
            );
        }

        throw error;

    } finally {
        client.release();
    }
}

module.exports = { getMatchStats };
