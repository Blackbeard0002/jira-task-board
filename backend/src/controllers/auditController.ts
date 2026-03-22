// super thin — just returns audit rows sorted newest first
import { Request, Response } from "express";
import { getTaskHistory } from "../services/auditService";

export const history = async (req: Request, res: Response) => {

    const taskId = req.params.taskId as string;

    const logs = await getTaskHistory(taskId);

    res.json(logs);

};