import { Request, Response, NextFunction } from "express";
import prisma from "../prisma";

interface AuthUser {
    userId: string;
}

export const requireProjectRole = (allowedRoles: string[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = req.user as AuthUser;
            const userId = user.userId;

            let projectId: string | null = null;

            if (req.params.projectId && !Array.isArray(req.params.projectId)) {
                projectId = req.params.projectId;
            }

            if (!projectId && req.body.projectId) {
                projectId = req.body.projectId;
            }

            if (!projectId && req.params.taskId && !Array.isArray(req.params.taskId)) {
                const task = await prisma.task.findUnique({
                    where: { id: req.params.taskId },
                    include: {
                        column: {
                            include: {
                                board: true,
                            },
                        },
                    },
                });

                projectId = task?.column.board.projectId || null;
            }

            if (!projectId && req.params.columnId && !Array.isArray(req.params.columnId)) {
                const column = await prisma.column.findUnique({
                    where: { id: req.params.columnId },
                    include: {
                        board: true,
                    },
                });

                projectId = column?.board.projectId || null;
            }

            if (!projectId) {
                return res.status(400).json({ error: "Project not found" });
            }

            const membership = await prisma.projectMembership.findUnique({
                where: {
                    userId_projectId: {
                        userId,
                        projectId,
                    },
                },
            });

            if (!membership) {
                return res.status(403).json({ error: "Not part of project" });
            }

            if (!allowedRoles.includes(membership.role)) {
                return res.status(403).json({ error: "Forbidden" });
            }

            next();
        } catch {
            res.status(500).json({ error: "Authorization error" });
        }
    };
};