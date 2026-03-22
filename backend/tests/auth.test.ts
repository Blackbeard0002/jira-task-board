// quick smoke tests for register + login
import request from "supertest";
import app from "../src/server";

describe("Auth APIs", () => {
    const user = {
        name: "Test User",
        email: `test${Date.now()}@example.com`,
        password: "123456",
    };

    it("should register user", async () => {
        const res = await request(app).post("/auth/register").send(user);

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("user");
    });

    it("should login user", async () => {
        const res = await request(app).post("/auth/login").send({
            email: user.email,
            password: user.password,
        });

        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("refreshToken");
    });
});