// inbox for logged in user only
import { Request, Response } from "express";
import {
    getUserNotifications,
    markNotificationReadForUser,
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

        const user = req.user as AuthUser;
        const notification = await markNotificationReadForUser(
            notificationId,
            user.userId
        );

        res.json(notification);
    } catch (error: unknown) {
        const msg = getErrorMessage(error);
        // split status codes so client can show proper message
        if (msg === "Notification not found") {
            return res.status(404).json({ error: msg });
        }
        if (msg === "Not allowed to modify this notification") {
            return res.status(403).json({ error: msg });
        }
        res.status(400).json({ error: msg });
    }
};