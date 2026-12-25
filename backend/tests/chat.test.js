import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach
} from "vitest";

import chatService from "../src/services/chatService.js";

const { checkRateLimit } = chatService;

describe("Chat rate limiting", () => {

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("allows the first message", () => {

        expect(() => {
            checkRateLimit(10001);
        }).not.toThrow();

    });

    it("allows five messages within ten seconds", () => {

        for (let i = 0; i < 5; i++) {

            expect(() => {
                checkRateLimit(10002);
            }).not.toThrow();

        }
    });

    it("rejects the sixth message", () => {

        for (let i = 0; i < 5; i++) {
            checkRateLimit(10003);
        }

        expect(() => {
            checkRateLimit(10003);
        }).toThrow("Too many messages");

    });

    it("returns HTTP 429 for excessive messages", () => {

        for (let i = 0; i < 5; i++) {
            checkRateLimit(10004);
        }

        let error;

        try {
            checkRateLimit(10004);
        } catch (err) {
            error = err;
        }

        expect(error?.status).toBe(429);

    });

    it("allows messages after ten seconds", () => {

        for (let i = 0; i < 5; i++) {
            checkRateLimit(10005);
        }

        vi.advanceTimersByTime(10001);

        expect(() => {
            checkRateLimit(10005);
        }).not.toThrow();

    });

    it("maintains separate limits for different users", () => {

        for (let i = 0; i < 5; i++) {
            checkRateLimit(10006);
        }

        expect(() => {
            checkRateLimit(10007);
        }).not.toThrow();

    });

    it("does not reset the limit before ten seconds", () => {

        for (let i = 0; i < 5; i++) {
            checkRateLimit(10008);
        }

        vi.advanceTimersByTime(9000);

        expect(() => {
            checkRateLimit(10008);
        }).toThrow("Too many messages");

    });

});