// columns under a board (wip limit optional when creating custom col)
import { Request, Response } from "express";
import { createColumn, getColumns, renameColumn, deleteColumn, reorderColumn } from "../services/columnService";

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

export const rename = async (req: Request, res: Response) => {
    try {
        const columnId = req.params.columnId;

        if (!columnId || Array.isArray(columnId)) {
            return res.status(400).json({ error: "Invalid columnId" });
        }

        const { name } = req.body;

        const column = await renameColumn(columnId, name);

        res.json(column);
    } catch (error: unknown) {
        res.status(400).json({ error: error instanceof Error ? error.message : "Unknown error" });
    }
};

export const remove = async (req: Request, res: Response) => {
    try {
        const columnId = req.params.columnId;

        if (!columnId || Array.isArray(columnId)) {
            return res.status(400).json({ error: "Invalid columnId" });
        }

        const result = await deleteColumn(columnId);

        res.json(result);
    } catch (error: unknown) {
        res.status(400).json({ error: error instanceof Error ? error.message : "Unknown error" });
    }
};

export const reorder = async (req: Request, res: Response) => {
    try {
        const columnId = req.params.columnId;

        if (!columnId || Array.isArray(columnId)) {
            return res.status(400).json({ error: "Invalid columnId" });
        }

        const { order } = req.body;

        const column = await reorderColumn(columnId, order);

        res.json(column);
    } catch (error: unknown) {
        res.status(400).json({ error: error instanceof Error ? error.message : "Unknown error" });
    }
};