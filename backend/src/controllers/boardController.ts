// boards = one kanban per project basically
import { Request, Response } from "express";
import { createBoard, getBoards } from "../services/boardService";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error";
}

export const create = async (req: Request, res: Response) => {
    try {
        const { name, projectId } = req.body;

        if (!name || !projectId) {
            return res.status(400).json({ error: "name and projectId required" });
        }

        const board = await createBoard(name, projectId);

        res.status(201).json(board);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const list = async (req: Request, res: Response) => {
    try {
        const projectId = req.params.projectId as string;

        if (!projectId) {
            return res.status(400).json({ error: "ProjectId required" });
        }

        const boards = await getBoards(projectId);
        res.json(boards);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};