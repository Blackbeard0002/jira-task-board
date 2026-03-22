// global admin vs normal user rules for POST /projects
import request from "supertest";
import app from "../src/server";
import {
    GLOBAL_ADMIN_EMAIL,
    GLOBAL_ADMIN_PASSWORD,
} from "./globalAdminCredentials";

describe("Project APIs", () => {
    it("should forbid project creation for non-global-admin users", async () => {
        const agent = request.agent(app);
        const user = {
            name: "Proj User",
            email: `proj${Date.now()}@example.com`,
            password: "123456",
        };

        await agent.post("/auth/register").send(user);
        await agent.post("/auth/login").send({
            email: user.email,
            password: user.password,
        });

        const res = await agent.post("/projects").send({
            name: "Test Project",
            description: "desc",
        });

        expect(res.statusCode).toBe(403);
    });

    it("should allow global admin to create project", async () => {
        const agent = request.agent(app);

        await agent.post("/auth/login").send({
            email: GLOBAL_ADMIN_EMAIL,
            password: GLOBAL_ADMIN_PASSWORD,
        });

        const res = await agent.post("/projects").send({
            name: "Test Project",
            description: "desc",
        });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("id");
    });
});
