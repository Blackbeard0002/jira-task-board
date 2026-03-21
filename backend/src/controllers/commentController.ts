import { Request, Response } from "express";
import { createComment, getTaskComments } from "../services/commentService";

interface AuthUser {
    userId: string;
}

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error";
}

export const create = async (req: Request, res: Response) => {
    try {
        const { taskId, content } = req.body;

        if (!taskId || !content) {
            return res.status(400).json({ error: "taskId and content are required" });
        }

        const user = req.user as AuthUser;
        const userId = user.userId;

        const comment = await createComment(taskId, userId, content);

        res.status(201).json(comment);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const list = async (req: Request, res: Response) => {
    const taskId = req.params.taskId;

    if (!taskId || Array.isArray(taskId)) {
        return res.status(400).json({ error: "Invalid taskId" });
    }

    const comments = await getTaskComments(taskId);

    res.json(comments);
};