import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import pool from "../src/db.js";
import { randomUUID } from "node:crypto";

const email = `test-${randomUUID()}@example.com`;
const password = "TestPassword@123";

let token;

describe("Authentication API", () => {

    it("should return healthy server status", async () => {
        const res = await request(app)
            .get("/api/health");

        expect(res.status).toBe(200);
        expect(res.body.status).toBe("ok");
    });

    it("should register a new fan", async () => {
        const res = await request(app)
            .post("/api/auth/signup")
            .send({
                name: "Automated Test",
                email,
                password,
                role: "admin"
            });

        expect(res.status).toBe(201);
        expect(res.body.user.role).toBe("fan");
        expect(res.body.token).toBeTruthy();
        expect(res.body.user.password_hash).toBeUndefined();

        token = res.body.token;
    });

    it("should reject duplicate emails", async () => {
        const res = await request(app)
            .post("/api/auth/signup")
            .send({
                name: "Duplicate Test",
                email,
                password
            });

        expect(res.status).toBe(409);
    });

    it("should login successfully", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email, password });

        expect(res.status).toBe(200);
        expect(res.body.token).toBeTruthy();

        token = res.body.token;
    });

    it("should reject incorrect passwords", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email,
                password: "wrongpassword"
            });

        expect(res.status).toBe(401);
    });

    it("should allow authenticated users", async () => {
        const res = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.user.email).toBe(email);
    });

    it("should reject requests without token", async () => {
        const res = await request(app)
            .get("/api/auth/me");

        expect(res.status).toBe(401);
    });

    it("should reject invalid tokens", async () => {
        const res = await request(app)
            .get("/api/auth/me")
            .set("Authorization", "Bearer invalid-token");

        expect(res.status).toBe(401);
    });

});

afterAll(async () => {
    try {
        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [email]
        );
    } finally {
        await pool.end();
    }
});