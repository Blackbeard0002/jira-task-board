import prisma from "../prisma";

export const logAction = async (
    taskId: string,
    action: string
) => {

    await prisma.auditLog.create({
        data: {
            taskId,
            action
        }
    });

};

export const getTaskHistory = async (taskId: string) => {

    return prisma.auditLog.findMany({
        where: { taskId },
        orderBy: {
            createdAt: "desc"
        }
    });

};