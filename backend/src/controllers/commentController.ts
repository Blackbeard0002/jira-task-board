// comments thread on a task — update/delete checks author in service layer
import { Request, Response } from "express";
import { createComment, getTaskComments, deleteComment, updateComment } from "../services/commentService";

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

// GET /comments/task/:taskId
export const list = async (req: Request, res: Response) => {
    const taskId = req.params.taskId;

    if (!taskId || Array.isArray(taskId)) {
        return res.status(400).json({ error: "Invalid taskId" });
    }

    const comments = await getTaskComments(taskId);

    res.json(comments);
};

export const update = async (req: Request, res: Response) => {
    try {
        const commentId = req.params.commentId;

        if (!commentId || Array.isArray(commentId)) {
            return res.status(400).json({ error: "Invalid commentId" });
        }

        const { content } = req.body;

        if (!content) {
            return res.status(400).json({ error: "Content required" });
        }

        const user = req.user as AuthUser;

        const updated = await updateComment(commentId, content, user.userId);

        res.json(updated);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ error: error.message });
        } else {
            res.status(400).json({ error: "Unknown error" });
        }
    }
};

export const remove = async (req: Request, res: Response) => {
    try {
        const commentId = req.params.commentId;

        if (!commentId || Array.isArray(commentId)) {
            return res.status(400).json({ error: "Invalid commentId" });
        }

        const user = req.user as AuthUser;

        const result = await deleteComment(commentId, user.userId);

        res.json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ error: error.message });
        } else {
            res.status(400).json({ error: "Unknown error" });
        }
    }
};