
import { describe, it, expect } from "vitest";

import predictionService from "../src/services/predictionService.js";

const {
    getBucket,
    calculatePoints
} = predictionService;

describe("Prediction bucket calculation", () => {

    it.each([
        [0, "0-5"],
        [5, "0-5"],
        [6, "6-10"],
        [10, "6-10"],
        [11, "11+"],
        [36, "11+"]
    ])("maps %i runs to %s", (runs, bucket) => {
        expect(getBucket(runs)).toBe(bucket);
    });

});

describe("Prediction points calculation", () => {

    it.each([
        ["0-5", "0-5", 10],
        ["6-10", "6-10", 10],
        ["11+", "11+", 10],

        ["0-5", "6-10", 3],
        ["6-10", "0-5", 3],
        ["6-10", "11+", 3],
        ["11+", "6-10", 3],

        ["0-5", "11+", 0],
        ["11+", "0-5", 0]
    ])(
        "%s predicted, %s actual = %i points",
        (predicted, actual, points) => {
            expect(
                calculatePoints(predicted, actual)
            ).toBe(points);
        }
    );

});
