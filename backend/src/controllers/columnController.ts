import { Request, Response } from "express";
import { createColumn, getColumns } from "../services/columnService";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error";
}

export const create = async (req: Request, res: Response) => {
    try {
        const { name, boardId, order, wipLimit } = req.body;

        if (!name || !boardId) {
            return res.status(400).json({ error: "name and boardId are required" });
        }

        const column = await createColumn(name, boardId, order, wipLimit);

        res.status(201).json(column);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const list = async (req: Request, res: Response) => {
    const boardId = req.params.boardId;

    if (!boardId || Array.isArray(boardId)) {
        return res.status(400).json({ error: "Invalid boardId" });
    }

    const columns = await getColumns(boardId);

    res.json(columns);
};