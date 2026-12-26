import { describe, it, expect } from "vitest";

import askService from "../src/services/askService.js";

import commentaryService from "../src/services/commentaryService.js";

const { buildAnswer } = askService;

const {
    renderCommentary,
    getOutcome
} = commentaryService;

const stats = {
    battingTeam: "Australia",
    teamA: "India",
    innings: 2,

    score: {
        runs: 46,
        wickets: 2,
        overs: "5.2",
        runRate: 8.63
    },

    chase: {
        target: 208,
        runsRequired: 162,
        ballsRemaining: 88,
        requiredRunRate: 11.05
    },

    firstInningsScore: 207,

    result: null,

    batting: [
        {
            player: "Travis Head",
            runs: 26,
            balls: 14,
            fours: 5,
            sixes: 0
        }
    ],

    bowling: [
        {
            player: "Kuldeep Yadav",
            wickets: 1,
            runs_conceded: 6,
            legal_balls: 6
        }
    ],

    overs: [
        {
            over: 4,
            runs: 13,
            wickets: 0,
            legal_balls: 6
        }
    ],

    recentBalls: []
};

const ball = {
    seq: 965,
    batsman: "Tim David",
    bowler: "Kuldeep Yadav",
    runs: 4,
    extras: 0,
    extra_type: null,
    is_wicket: false,
    is_legal: true,
    score_after: 129,
    wickets_after: 4
};

describe("Grounded AI answers", () => {

    it("returns the actual current score", () => {

        const answer = buildAnswer(
            { intent: "SCORE" },
            stats
        );

        expect(answer).toContain("46/2");
        expect(answer).toContain("5.2");
    });

    it("returns the actual run rate", () => {

        expect(
            buildAnswer({ intent: "RUN_RATE" }, stats)
        ).toContain("8.63");
    });

    it("returns the correct chase information", () => {

        const answer = buildAnswer(
            { intent: "CHASE" },
            stats
        );

        expect(answer).toContain("162");
        expect(answer).toContain("88");
        expect(answer).toContain("208");
        expect(answer).toContain("11.05");
    });

    it("identifies the highest run scorer", () => {

        const answer = buildAnswer(
            { intent: "TOP_BATTER" },
            stats
        );

        expect(answer).toContain("Travis Head");
        expect(answer).toContain("26");
    });

    it("identifies the leading wicket taker", () => {

        expect(
            buildAnswer({ intent: "TOP_BOWLER" }, stats)
        ).toContain("Kuldeep Yadav");
    });

    it("returns stored over statistics", () => {

        const answer = buildAnswer(
            { intent: "OVER_STATS", over: 4 },
            stats
        );

        expect(answer).toContain("13 runs");
    });

    it("refuses unavailable over statistics", () => {

        expect(
            buildAnswer(
                { intent: "OVER_STATS", over: 20 },
                stats
            )
        ).toContain("not available");
    });

    it("refuses unknown intents", () => {

        expect(
            buildAnswer(
                { intent: "INVENT_SCORE" },
                stats
            )
        ).toContain("not available");
    });

    it("refuses unavailable player information", () => {

        expect(
            buildAnswer(
                {
                    intent: "PLAYER_STATS",
                    player: "Unknown Player"
                },
                stats
            )
        ).toContain("not available");
    });

    it("returns the recorded first innings score", () => {

        expect(
            buildAnswer(
                { intent: "FIRST_INNINGS" },
                stats
            )
        ).toContain("207");
    });
});

describe("Grounded AI commentary", () => {

    it("identifies a boundary", () => {

        expect(getOutcome(ball)).toBe("FOUR");
    });

    it("identifies a six", () => {

        expect(
            getOutcome({ ...ball, runs: 6 })
        ).toBe("SIX");
    });

    it("identifies a wicket", () => {

        expect(
            getOutcome({
                ...ball,
                runs: 0,
                is_wicket: true
            })
        ).toBe("WICKET");
    });

    it("identifies an extra delivery", () => {

        expect(
            getOutcome({
                ...ball,
                runs: 0,
                extras: 1,
                is_legal: false
            })
        ).toBe("EXTRA");
    });

    it("preserves actual players and score", () => {

        const commentary = renderCommentary(ball, 0);

        expect(commentary).toContain("Tim David");
        expect(commentary).toContain("Kuldeep Yadav");
        expect(commentary).toContain("129/4");
        expect(commentary).toContain("4 run(s)");
    });

    it("rejects invalid AI style selections", () => {

        expect(
            () => renderCommentary(ball, 999)
        ).toThrow("Invalid commentary style");
    });
});