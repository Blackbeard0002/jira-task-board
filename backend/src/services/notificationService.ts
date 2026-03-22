import prisma from "../prisma";

// each notification row belongs to exactly one user (no "everyone" table spam)

// helper if other code wants to notify (most task stuff inlines prisma tho)
export const createNotification = async (
    userId: string,
    message: string
) => {

    return prisma.notification.create({
        data: {
            userId,
            message
        }
    });

};

export const getUserNotifications = async (userId: string) => {

    return prisma.notification.findMany({
        where: { userId }, // important: filter by user so u dont leak others msgs
        orderBy: {
            createdAt: "desc"
        }
    });

};

// legacy helper — api uses markNotificationReadForUser instead (safer)
export const markNotificationRead = async (notificationId: string) => {

    return prisma.notification.update({
        where: { id: notificationId },
        data: {
            read: true
        }
    });

};

// so u cant mark someone elses notifs read by guessing uuid
export const markNotificationReadForUser = async (
    notificationId: string,
    userId: string
) => {
    const existing = await prisma.notification.findUnique({
        where: { id: notificationId },
    });

    if (!existing) {
        throw new Error("Notification not found");
    }

    if (existing.userId !== userId) {
        throw new Error("Not allowed to modify this notification");
    }

    return prisma.notification.update({
        where: { id: notificationId },
        data: { read: true },
    });
};