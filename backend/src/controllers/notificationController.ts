import { Request, Response } from "express";
import {
    getUserNotifications,
    markNotificationRead,
} from "../services/notificationService";

interface AuthUser {
    userId: string;
}

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error";
}

export const getNotifications = async (req: Request, res: Response) => {
    try {
        const user = req.user as AuthUser;
        const userId = user.userId;

        const notifications = await getUserNotifications(userId);

        res.json(notifications);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const markRead = async (req: Request, res: Response) => {
    try {
        const notificationId = req.params.id;

        if (!notificationId || Array.isArray(notificationId)) {
            return res.status(400).json({ error: "Invalid notificationId" });
        }

        const notification = await markNotificationRead(notificationId);

        res.json(notification);
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};