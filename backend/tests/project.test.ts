import request from "supertest";
import app from "../src/server";

const agent = request.agent(app);

describe("Project APIs", () => {
    const user = {
        name: "Proj User",
        email: `proj${Date.now()}@example.com`,
        password: "123456",
    };

    it("should register, login and create project", async () => {
        // register first
        await agent.post("/auth/register").send(user);

        // login
        await agent.post("/auth/login").send({
            email: user.email,
            password: user.password,
        });

        // create project
        const res = await agent.post("/projects").send({
            name: "Test Project",
            description: "desc",
        });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("id");
    });
});