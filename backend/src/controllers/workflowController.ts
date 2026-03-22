// tells frontend which column transitions are legal (matches backend move rules)
import { Request, Response } from "express";
import { getWorkflow } from "../services/workflowService";

export const getWorkflowController = async (req: Request, res: Response) => {
    try {
        const boardId = req.params.boardId;

        if (!boardId || Array.isArray(boardId)) {
            return res.status(400).json({ error: "Invalid boardId" });
        }

        const workflow = await getWorkflow(boardId);

        res.json({ columns: workflow });
    } catch (error: unknown) {
        res.status(400).json({
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};