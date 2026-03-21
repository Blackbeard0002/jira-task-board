import { Request, Response } from "express";
import {
    createProject,
    getProjects,
    addMember,
    getProjectMembers,
} from "../services/projectService";

interface AuthUser {
    userId: string;
}

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error";
}

export const create = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;

        const user = req.user as AuthUser;
        const userId = user.userId;

        const project = await createProject(name, userId);

        res.status(201).json(project);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const list = async (_req: Request, res: Response) => {
    const projects = await getProjects();
    res.json(projects);
};

export const addProjectMember = async (req: Request, res: Response) => {
    try {
        const projectId = req.params.projectId;

        if (!projectId || Array.isArray(projectId)) {
            return res.status(400).json({ error: "Invalid projectId" });
        }

        const { userId, role } = req.body;

        const member = await addMember(projectId, userId, role);

        res.status(201).json(member);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const listMembers = async (req: Request, res: Response) => {
    const projectId = req.params.projectId;

    if (!projectId || Array.isArray(projectId)) {
        return res.status(400).json({ error: "Invalid projectId" });
    }

    const members = await getProjectMembers(projectId);

    res.json(members);
};