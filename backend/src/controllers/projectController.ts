import { Request, Response } from "express";
import {
    createProject,
    getProjectsForUser,
    addMember,
    getProjectMembers,
    updateProject,
    archiveProject,
} from "../services/projectService";
import { GlobalRole } from "@prisma/client";
import prisma from "../prisma";

interface AuthUser {
    userId: string;
    role: GlobalRole;
}

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error";
}

export const create = async (req: Request, res: Response) => {
    try {
        const { name, description } = req.body;

        const user = req.user as AuthUser;
        const userId = user.userId;

        const dbUser = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (dbUser?.role !== "ADMIN") {
            return res.status(403).json({
                error: "Only Global Admin can create projects",
            });
        }

        const project = await createProject(name, userId, description);

        res.status(201).json(project);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const list = async (req: Request, res: Response) => {
    const user = req.user as AuthUser;
    const projects = await getProjectsForUser(
        user.userId,
        user.role === GlobalRole.ADMIN
    );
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

export const update = async (req: Request, res: Response) => {
    try {
        const projectId = req.params.projectId;

        if (!projectId || Array.isArray(projectId)) {
            return res.status(400).json({ error: "Invalid projectId" });
        }

        const { name } = req.body;

        const project = await updateProject(projectId, { name });

        res.json(project);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ error: error.message });
        } else {
            res.status(400).json({ error: "Unknown error" });
        }
    }
};

export const archive = async (req: Request, res: Response) => {
    try {
        const projectId = req.params.projectId;

        if (!projectId || Array.isArray(projectId)) {
            return res.status(400).json({ error: "Invalid projectId" });
        }

        const project = await archiveProject(projectId);

        res.json(project);
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ error: error.message });
        } else {
            res.status(400).json({ error: "Unknown error" });
        }
    }
};