// simple user list for picking assignees in the frontend (no passwords returned)
import express from "express";
import { authenticate } from "../middlewares/authMiddleware";
import prisma from "../prisma";
import { updateAvatar } from "../controllers/userController";

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
        },
    });

    res.json(users);
});

router.put("/avatar", authenticate, updateAvatar);

export default router;