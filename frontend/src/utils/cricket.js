export function formatTeam(team) {

    const teams = {
        India: "IND",
        Australia: "AUS"
    };

    return teams[team] || team;
}

export function getTeamFlag(team) {

    const flags = {
        India: "🇮🇳",
        Australia: "🇦🇺"
    };

    return flags[team] || "🏏";
}

export function getBallLabel(ball) {

    if (ball.is_wicket || ball.isWicket) {

        return "W";
    }

    if (ball.extra_type === "wide") {

        return "Wd";
    }

    if (ball.extra_type === "no-ball") {

        return "Nb";
    }

    return String(ball.runs);
}

export function getBallColor(ball) {

    if (ball.is_wicket || ball.isWicket) {

        return "bg-rose-500/20 text-rose-300 border-rose-500/30";
    }

    if (ball.extras > 0) {

        return "bg-amber-500/20 text-amber-300 border-amber-500/30";
    }

    if (ball.runs === 6) {

        return "bg-violet-500/20 text-violet-300 border-violet-500/30";
    }

    if (ball.runs === 4) {

        return "bg-blue-500/20 text-blue-300 border-blue-500/30";
    }

    return "bg-background text-slate-300 border-border";
}

export function formatTime(date) {

    return new Date(date).toLocaleTimeString("en-IN", {

        hour: "2-digit",
        minute: "2-digit"
    });
}