import { Request, Response } from "express";
import { createBoard, getBoards } from "../services/boardService";

export const create = async (req: Request, res: Response) => {
    const { name, projectId } = req.body;

    const board = await createBoard(name, projectId);

    res.status(201).json(board);
};

export const list = async (req: Request, res: Response) => {
    const projectId = req.params.projectId as string;

    const boards = await getBoards(projectId);

    res.json(boards);
};