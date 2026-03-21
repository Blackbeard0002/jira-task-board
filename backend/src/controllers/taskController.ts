import { Request, Response } from "express";
import {
    createTask,
    getColumnTasks,
    assignTask,
    moveTask,
} from "../services/taskService";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error";
}

export const create = async (req: Request, res: Response) => {
    try {
        const { title, description, columnId, type, priority } = req.body;

        if (!title || !columnId) {
            return res.status(400).json({ error: "title and columnId are required" });
        }

        const task = await createTask(
            title,
            description,
            columnId,
            type,
            priority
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