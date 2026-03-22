import { Request, Response, NextFunction } from "express";
import prisma from "../prisma";
import { ProjectRole } from "@prisma/client";

interface AuthUser {
    userId: string;
}

// factory: returns middleware that checks ur role *inside the project* (admin/member/viewer)
// kinda annoying but the project id isnt always in the url so we have to hunt for it
export const requireProjectRole = (allowedRoles: ProjectRole[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = req.user as AuthUser;

            if (!user) {
                return res.status(401).json({ error: "Unauthorized" });
            }

            const userId = user.userId;

            let projectId: string | null = null;

            // project id might be in the path or body already
            if (req.params.projectId && !Array.isArray(req.params.projectId)) {
                projectId = req.params.projectId;
            }

            if (!projectId && req.body?.projectId) {
                projectId = req.body.projectId;
            }

            // eg creating task: body has columnId, column belongs to a board, board has projectId
            if (!projectId && req.body?.columnId) {
                const column = await prisma.column.findUnique({
                    where: { id: req.body.columnId },
                    select: {
                        board: {
                            select: { projectId: true },
                        },
                    },
                });

                projectId = column?.board?.projectId ?? null;

            }

            // eg /tasks/:taskId/... — look up task then same chain column→board→project
            if (!projectId && req.params.taskId && !Array.isArray(req.params.taskId)) {
                const task = await prisma.task.findUnique({
                    where: { id: req.params.taskId },
                    select: { columnId: true },
                });

                if (!task) {
                    // fake uuid in url shouldnt say "project not found" imo so 404 here
                    return res.status(404).json({ error: "Task not found" });
                }

                if (task.columnId) {
                    const column = await prisma.column.findUnique({
                        where: { id: task.columnId },
                        select: { boardId: true },
                    });

                    if (column?.boardId) {
                        const board = await prisma.board.findUnique({
                            where: { id: column.boardId },
                            select: { projectId: true },
                        });

                        projectId = board?.projectId ?? null;
                    }
                }
            }

            // some routes use /column/:columnId style
            if (!projectId && req.params.columnId && !Array.isArray(req.params.columnId)) {
                const column = await prisma.column.findUnique({
                    where: { id: req.params.columnId },
                    select: { boardId: true },
                });

                if (!column) {
                    return res.status(400).json({ error: "Column not found" });
                }

                const board = await prisma.board.findUnique({
                    where: { id: column.boardId },
                    select: { projectId: true },
                });

                projectId = board?.projectId ?? null;
            }

            // board routes
            if (!projectId && req.params.boardId && !Array.isArray(req.params.boardId)) {
                const board = await prisma.board.findUnique({
                    where: { id: req.params.boardId },
                    select: { projectId: true },
                });

                projectId = board?.projectId ?? null;
            }

            if (!projectId) {
                return res.status(400).json({ error: "Project not found" });
            }
            const dbUser = await prisma.user.findUnique({
                where: { id: userId },
            });
            // global admin skips project membership (spec said they manage stuff)
            if (dbUser?.role === "ADMIN") {
                return next();
            }

            // normal users: must actually be on the project + have the right project role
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
        } catch (error) {
            // shouldnt happen often but prisma can throw random errors
            console.error("AUTH ERROR:", error);
            res.status(500).json({ error: "Authorization error" });
        }
    };
};