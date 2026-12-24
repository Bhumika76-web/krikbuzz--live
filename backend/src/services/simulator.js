const { simulateBall } = require("./matchService");

let timer = null;
let running = false;

function startSimulator(matchId = "demo") {
    if (timer) return;

    async function tick() {
        if (running) return;

        running = true;

        try {
            const ball = await simulateBall(matchId);

            console.log(
                `[LIVE] ${ball.matchId} | ` +
                `Seq: ${ball.seq} | ` +
                `${ball.score}/${ball.wickets} | ` +
                `Overs: ${ball.overs}`
            );

        } catch (error) {
            console.error(
                "Simulator error:",
                error.code || error.message
            );

        } finally {
            running = false;
        }
    }

    timer = setInterval(tick, 2500);

    void tick();

    console.log("Live cricket simulator started");
}

function stopSimulator() {
    clearInterval(timer);
    timer = null;
}

module.exports = {
    startSimulator,
    stopSimulator
};