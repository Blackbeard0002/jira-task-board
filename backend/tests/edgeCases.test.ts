// extra tests for wip, 401/403, bad ids, notification privacy, etc
import request from "supertest";
import { randomUUID } from "crypto";
import app from "../src/server";
import prisma from "../src/prisma";
import {
    GLOBAL_ADMIN_EMAIL,
    GLOBAL_ADMIN_PASSWORD,
} from "./globalAdminCredentials";

describe("Edge cases (rubric)", () => {
    const adminAgent = request.agent(app);
    let projectId = "";
    let boardId = "";
    let toDoColumnId = "";

    beforeAll(async () => {
        await adminAgent.post("/auth/login").send({
            email: GLOBAL_ADMIN_EMAIL,
            password: GLOBAL_ADMIN_PASSWORD,
        });

        const project = await adminAgent.post("/projects").send({
            name: `Edge Proj ${Date.now()}`,
            description: "edge",
        });
        expect(project.statusCode).toBe(201);
        projectId = project.body.id;

        const board = await adminAgent.post("/boards").send({
            name: "Edge Board",
            projectId,
        });
        expect(board.statusCode).toBe(201);
        boardId = board.body.id;

        const columnsRes = await adminAgent.get(`/columns/${boardId}`);
        expect(columnsRes.statusCode).toBe(200);
        toDoColumnId = columnsRes.body[0].id;
    });

    it("returns 400 when WIP limit is exceeded", async () => {
        await prisma.column.update({
            where: { id: toDoColumnId },
            data: { wipLimit: 1 },
        });

        const first = await adminAgent.post("/tasks").send({
            title: "WIP one",
            columnId: toDoColumnId,
            type: "TASK",
            priority: "LOW",
        });
        expect(first.statusCode).toBe(201);

        const second = await adminAgent.post("/tasks").send({
            title: "WIP two",
            columnId: toDoColumnId,
            type: "TASK",
            priority: "LOW",
        });
        expect(second.statusCode).toBe(400);
        expect(String(second.body.error)).toMatch(/WIP/i);

        await prisma.column.update({
            where: { id: toDoColumnId },
            data: { wipLimit: null },
        });
    });

    it("returns 401 for authenticated routes without login", async () => {
        const res = await request(app).get(`/boards/${boardId}/tasks`);
        expect(res.statusCode).toBe(401);
    });

    it("returns 403 when VIEWER tries to create a task", async () => {
        const viewer = {
            name: "Viewer User",
            email: `viewer${Date.now()}@example.com`,
            password: "123456",
        };
        const viewerAgent = request.agent(app);
        await viewerAgent.post("/auth/register").send(viewer);
        const login = await viewerAgent.post("/auth/login").send({
            email: viewer.email,
            password: viewer.password,
        });
        expect(login.statusCode).toBe(200);

        const usersRes = await adminAgent.get("/users");
        const u = (usersRes.body as { id: string; email: string }[]).find(
            (x) => x.email === viewer.email
        );
        if (!u) throw new Error("viewer user missing");

        const add = await adminAgent.post(`/projects/${projectId}/members`).send({
            userId: u.id,
            role: "VIEWER",
        });
        expect(add.statusCode).toBe(201);

        const res = await viewerAgent.post("/tasks").send({
            title: "Blocked",
            columnId: toDoColumnId,
            type: "TASK",
            priority: "LOW",
        });
        expect(res.statusCode).toBe(403);
    });

    it("returns 404 for move on non-existent task id", async () => {
        const fakeId = randomUUID();
        const res = await adminAgent
            .put(`/tasks/${fakeId}/move`)
            .send({ targetColumnId: toDoColumnId });
        expect(res.statusCode).toBe(404);
    });

    it("returns 400 when parentTaskId is not a story", async () => {
        const parent = await adminAgent.post("/tasks").send({
            title: "Non-story parent",
            columnId: toDoColumnId,
            type: "TASK",
            priority: "MEDIUM",
        });
        expect(parent.statusCode).toBe(201);

        const child = await adminAgent.post("/tasks").send({
            title: "Child",
            columnId: toDoColumnId,
            type: "TASK",
            priority: "MEDIUM",
            parentTaskId: parent.body.id,
        });
        expect(child.statusCode).toBe(400);
        expect(String(child.body.error)).toMatch(/story/i);
    });

    it("returns 400 when parentTaskId does not exist", async () => {
        const res = await adminAgent.post("/tasks").send({
            title: "Orphan",
            columnId: toDoColumnId,
            type: "TASK",
            priority: "LOW",
            parentTaskId: randomUUID(),
        });
        expect(res.statusCode).toBe(400);
        expect(String(res.body.error)).toMatch(/Parent task not found/i);
    });

    it("does not let another user mark someone else's notification read", async () => {
        const owner = {
            name: "Notif Owner",
            email: `notif-owner${Date.now()}@example.com`,
            password: "123456",
        };
        await request(app).post("/auth/register").send(owner);

        const ownerAgent = request.agent(app);
        await ownerAgent.post("/auth/login").send({
            email: owner.email,
            password: owner.password,
        });

        const allUsers = await adminAgent.get("/users");
        const ownerRow = (allUsers.body as { id: string; email: string }[]).find(
            (x) => x.email === owner.email
        );
        if (!ownerRow) throw new Error("owner not in user list");

        const mem = await adminAgent.post(`/projects/${projectId}/members`).send({
            userId: ownerRow.id,
            role: "MEMBER",
        });
        expect(mem.statusCode).toBe(201);

        const task = await ownerAgent.post("/tasks").send({
            title: "Owned task",
            columnId: toDoColumnId,
            type: "TASK",
            priority: "LOW",
        });
        expect(task.statusCode).toBe(201);

        const notifs = await ownerAgent.get("/notifications");
        expect(notifs.statusCode).toBe(200);
        const nid = notifs.body[0]?.id;
        expect(nid).toBeDefined();

        const intruder = {
            name: "Intruder",
            email: `intruder${Date.now()}@example.com`,
            password: "123456",
        };
        await request(app).post("/auth/register").send(intruder);
        const badAgent = request.agent(app);
        await badAgent.post("/auth/login").send({
            email: intruder.email,
            password: intruder.password,
        });

        const patch = await badAgent.patch(`/notifications/${nid}/read`);
        expect(patch.statusCode).toBe(403);
        expect(String(patch.body.error)).toMatch(/not allowed|Not allowed/i);
    });
});
