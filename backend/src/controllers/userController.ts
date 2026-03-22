// avatar is just a url string for now (frontend would upload somewhere else maybe)
import { Request, Response } from "express";
import prisma from "../prisma";

export const updateAvatar = async (req: Request, res: Response) => {
    try {
        // req.user exists after authenticate middleware (typed weird so i cast)
        const user = (req as any).user;
        const { avatar } = req.body;

        if (!avatar) {
            return res.status(400).json({ error: "Avatar required" });
        }

        const updatedUser = await prisma.user.update({
            where: { id: user.userId },
            data: {
                avatarUrl: avatar,
            },
            select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
            },
        });

        res.json(updatedUser);
    } catch (error: unknown) {
        res.status(400).json({
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};