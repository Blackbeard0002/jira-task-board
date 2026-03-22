import request from "supertest";
import app from "../src/server";

const agent = request.agent(app);

let projectId = "";
let boardId = "";
let columnId = "";
let taskId = "";

interface User {
    id: string;
    email: string;
    name: string;
}

describe("Task Features", () => {
    const user = {
        name: "Task User",
        email: `task${Date.now()}@example.com`,
        password: "123456",
    };

    it("setup user, project, board", async () => {
        // register + login
        await agent.post("/auth/register").send(user);
        await agent.post("/auth/login").send({
            email: user.email,
            password: user.password,
        });

        // create project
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

        if (res.statusCode !== 200 && res.statusCode !== 201) {
            console.log("Task creation error:", res.body);
        }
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

        // find second user safely
        const assignee = users.find((u) => u.email === user2.email);

        if (!assignee) {
            throw new Error("Assignee user not found");
        }
        const addMemberRes = await agent.post(`/projects/${projectId}/members`).send({
            userId: assignee.id,
            role: "MEMBER",
        });

        console.log("ADD MEMBER:", addMemberRes.statusCode, addMemberRes.body);
        // assign task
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
});