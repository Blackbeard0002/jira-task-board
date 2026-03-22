import { Request, Response } from "express";
import {
    createTask,
    getColumnTasks,
    assignTask,
    moveTask,
    deleteTask,
    updateTask,
} from "../services/taskService";
import { Priority, TaskType } from "@prisma/client";

interface AuthUser {
    userId: string;
}

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error";
}

export const create = async (req: Request, res: Response) => {
    try {
        const { title, description, columnId, type, priority, dueDate } = req.body;

        if (!title || !columnId || !type || !priority) {
            return res.status(400).json({
                error: "title, columnId, type, priority required",
            });
        }

        const user = req.user as AuthUser;

        const task = await createTask(
            title,
            description,
            columnId,
            type as TaskType,
            priority as Priority,
            user.userId,
            dueDate
        );

        res.status(201).json(task);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const list = async (req: Request, res: Response) => {
    const columnId = req.params.columnId;

    if (!columnId || Array.isArray(columnId)) {
        return res.status(400).json({ error: "Invalid columnId" });
    }

    const tasks = await getColumnTasks(columnId);

    res.json(tasks);
};

export const assign = async (req: Request, res: Response) => {
    const taskId = req.params.taskId;

    if (!taskId || Array.isArray(taskId)) {
        return res.status(400).json({ error: "Invalid taskId" });
    }

    const { assigneeId } = req.body;

    if (!assigneeId) {
        return res.status(400).json({ error: "assigneeId required" });
    }

    const task = await assignTask(taskId, assigneeId);

    res.json(task);
};

export const move = async (req: Request, res: Response) => {
    const taskId = req.params.taskId;

    if (!taskId || Array.isArray(taskId)) {
        return res.status(400).json({ error: "Invalid taskId" });
    }

    const { targetColumnId } = req.body;

    if (!targetColumnId) {
        return res.status(400).json({ error: "targetColumnId required" });
    }

    const task = await moveTask(taskId, targetColumnId);

    res.json(task);
};

export const update = async (req: Request, res: Response) => {
    try {
        const taskId = req.params.taskId;

        if (!taskId || Array.isArray(taskId)) {
            return res.status(400).json({ error: "Invalid taskId" });
        }

        const { title, description, priority } = req.body;

        const task = await updateTask(taskId, {
            title,
            description,
            priority: priority as Priority,
        });

        res.json(task);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const remove = async (req: Request, res: Response) => {
    try {
        const taskId = req.params.taskId;

        if (!taskId || Array.isArray(taskId)) {
            return res.status(400).json({ error: "Invalid taskId" });
        }

        const result = await deleteTask(taskId);

        res.json(result);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};