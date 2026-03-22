import prisma from "../prisma";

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
        where: { userId },
        orderBy: {
            createdAt: "desc"
        }
    });

};

export const markNotificationRead = async (notificationId: string) => {

    return prisma.notification.update({
        where: { id: notificationId },
        data: {
            read: true
        }
    });

};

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