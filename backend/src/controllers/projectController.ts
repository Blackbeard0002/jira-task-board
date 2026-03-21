import { Request, Response } from "express";
import { createProject, getProjects } from "../services/projectService";

export const create = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;
        const userId = (req as any).user.userId;

        const project = await createProject(name, userId);

        res.status(201).json(project);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
};

export const list = async (req: Request, res: Response) => {
    const projects = await getProjects();
    res.json(projects);
};