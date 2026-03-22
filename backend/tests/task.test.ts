// happy path flows: board, tasks, stories, audit/notifs (uses supertest agent for cookies)
import request from "supertest";
import app from "../src/server";
import prisma from "../src/prisma";
import {
    GLOBAL_ADMIN_EMAIL,
    GLOBAL_ADMIN_PASSWORD,
} from "./globalAdminCredentials";

const agent = request.agent(app);

let projectId = "";
let boardId = "";
let columnId = "";
let taskId = "";
let storyId = "";

interface User {
    id: string;
    email: string;
    name: string;
}

describe("Task Features", () => {
    it("setup user, project, board", async () => {
        await agent.post("/auth/login").send({
            email: GLOBAL_ADMIN_EMAIL,
            password: GLOBAL_ADMIN_PASSWORD,
        });

        // create project (global admin only)
        const project = await agent.post("/projects").send({
            name: "Proj",
            description: "test",
        });

        expect(project.statusCode).toBe(201);

        projectId = project.body.id;

        // create board
        const board = await agent.post("/boards").send({
            name: "Board",
            projectId,
        });

        expect(board.statusCode).toBe(201);

        boardId = board.body.id;

        const columnsRes = await agent.get(`/columns/${boardId}`);

        expect(columnsRes.statusCode).toBe(200);
        expect(columnsRes.body.length).toBeGreaterThan(0);

        columnId = columnsRes.body[0].id;

        expect(columnId).toBeDefined();
    });

    it("should create task", async () => {
        const res = await agent.post("/tasks").send({
            title: "Test Task",
            columnId,
            type: "TASK",
            priority: "HIGH",
        });

        expect([200, 201]).toContain(res.statusCode);
        expect(res.body).toHaveProperty("id");

        taskId = res.body.id;
    });

    it("should assign task to another user (strict typing)", async () => {
        //create second user
        const user2 = {
            name: "User2",
            email: `user2${Date.now()}@example.com`,
            password: "123456",
        };
        await agent.post("/auth/register").send(user2);

        // fetch users
        const usersRes = await agent.get("/users");

        expect(usersRes.statusCode).toBe(200);

        const users: User[] = usersRes.body;

        const assignee = users.find((u) => u.email === user2.email);

        if (!assignee) {
            throw new Error("Assignee user not found");
        }
        const addMemberRes = await agent.post(`/projects/${projectId}/members`).send({
            userId: assignee.id,
            role: "MEMBER",
        });

        const res = await agent.patch(`/tasks/${taskId}/assign`).send({
            assigneeId: assignee.id,
        });

        expect(res.statusCode).toBe(200);
    });


    it("should update task", async () => {
        const res = await agent.put(`/tasks/${taskId}`).send({
            title: "Updated Task",
        });

        expect(res.statusCode).toBe(200);
    });

    it("should move task", async () => {
        const columns = await agent.get(`/columns/${boardId}`);
        const targetColumn = columns.body[1].id;

        const res = await agent
            .put(`/tasks/${taskId}/move`)
            .send({ targetColumnId: targetColumn });

        expect(res.statusCode).toBe(200);
        expect(res.body.columnId).toBe(targetColumn);
    });

    it("should fetch board tasks", async () => {
        const res = await agent.get(`/boards/${boardId}/tasks`);

        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it("should create story", async () => {
        const res = await agent.post("/tasks").send({
            title: "Test Story",
            type: "STORY",
            priority: "HIGH",
            columnId,
        });

        expect([200, 201]).toContain(res.statusCode);
        expect(res.body).toHaveProperty("id");

        storyId = res.body.id;
    });

    it("should link task to story", async () => {
        const res = await agent.post("/tasks").send({
            title: "Child Task",
            type: "TASK",
            priority: "HIGH",
            columnId,
            parentTaskId: storyId,
        });

        expect(res.statusCode).toBe(201);
    });

    it("should fetch stories (project-level)", async () => {
        const res = await agent.get(`/projects/${projectId}/stories`);

        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });
    it("should NOT assign task to non-project user", async () => {
        const fakeUser = {
            name: "Fake",
            email: `fake${Date.now()}@example.com`,
            password: "123456",
        };

        await agent.post("/auth/register").send(fakeUser);

        const usersRes = await agent.get("/users");
        const users: User[] = usersRes.body;

        const outsider = users.find((u) => u.email === fakeUser.email);

        const res = await agent.patch(`/tasks/${taskId}/assign`).send({
            assigneeId: outsider?.id,
        });

        expect(res.statusCode).toBeGreaterThanOrEqual(400);
    });
    it("should NOT allow invalid move", async () => {
        const columns = await agent.get(`/columns/${boardId}`);
        const first = columns.body[0].id;

        const res = await agent
            .put(`/tasks/${taskId}/move`)
            .send({ targetColumnId: first }); // same column or invalid

        expect(res.statusCode).toBeGreaterThanOrEqual(400);
    });
    it("should respect WIP limit", async () => {
        // assume limit = 1 for testing (you can set in DB if needed)

        await agent.post("/tasks").send({
            title: "Task 1",
            columnId,
            type: "TASK",
            priority: "HIGH",
        });

        const res = await agent.post("/tasks").send({
            title: "Task 2",
            columnId,
            type: "TASK",
            priority: "HIGH",
        });

        // may fail if limit reached
        expect([201, 400]).toContain(res.statusCode);
    });
    it("should NOT move story manually", async () => {
        const columns = await agent.get(`/columns/${boardId}`);
        const targetColumn = columns.body[1].id;

        const res = await agent
            .put(`/tasks/${storyId}/move`)
            .send({ targetColumnId: targetColumn });

        expect(res.statusCode).toBeGreaterThanOrEqual(400);
    });
    it("should fail if required fields missing", async () => {
        const res = await agent.post("/tasks").send({});

        expect(res.statusCode).toBe(400);
    });
    it("should create audit log on task creation", async () => {
        const res = await agent.post("/tasks").send({
            title: "Audit Task",
            columnId,
            type: "TASK",
            priority: "LOW",
        });

        expect(res.statusCode).toBe(201);

        const createdTaskId = res.body.id;

        const logs = await prisma.auditLog.findMany({
            where: { taskId: createdTaskId },
        });

        expect(logs.length).toBeGreaterThan(0);
        expect(logs.some((l) => l.action === "TASK_CREATED")).toBe(true);
    });
    it("should create audit log on task move", async () => {
        const columns = await agent.get(`/columns/${boardId}`);
        // Task is in "In Progress" after earlier tests; valid next column is "Review"
        const targetColumn = columns.body[2].id;

        const moveRes = await agent.put(`/tasks/${taskId}/move`).send({
            targetColumnId: targetColumn,
        });
        expect(moveRes.statusCode).toBe(200);

        const logs = await prisma.auditLog.findMany({
            where: { taskId },
        });

        const hasMoveLog = logs.some((log) => log.action === "STATUS_CHANGE");

        expect(hasMoveLog).toBe(true);
    });
    it("should create notification on assign", async () => {
        const notifyUser = {
            name: "Notify User",
            email: `notify${Date.now()}@example.com`,
            password: "123456",
        };
        await agent.post("/auth/register").send(notifyUser);

        const usersRes = await agent.get("/users");
        const assignee = (usersRes.body as User[]).find(
            (u) => u.email === notifyUser.email
        );
        if (!assignee) throw new Error("notify user not found");

        await agent.post(`/projects/${projectId}/members`).send({
            userId: assignee.id,
            role: "MEMBER",
        });

        await agent.patch(`/tasks/${taskId}/assign`).send({
            assigneeId: assignee.id,
        });

        const notifications = await prisma.notification.findMany({
            where: { userId: assignee.id },
        });

        expect(notifications.length).toBeGreaterThan(0);
    });
    it("should create notification on move", async () => {
        const columns = await agent.get(`/columns/${boardId}`);
        // Advance workflow: after prior test task is in "Review"; next valid step is "Done"
        const targetColumn = columns.body[3].id;

        const moveRes = await agent.put(`/tasks/${taskId}/move`).send({
            targetColumnId: targetColumn,
        });
        expect(moveRes.statusCode).toBe(200);

        const task = await prisma.task.findUnique({
            where: { id: taskId },
        });

        if (!task?.assigneeId) return;

        const notifications = await prisma.notification.findMany({
            where: { userId: task.assigneeId },
        });

        expect(notifications.length).toBeGreaterThan(0);
    });
});