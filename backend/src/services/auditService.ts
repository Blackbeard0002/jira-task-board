import prisma from "../prisma";

// history log for a task (who did what kinda thing)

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

// newest first so ui can show timeline top down
export const getTaskHistory = async (taskId: string) => {

    return prisma.auditLog.findMany({
        where: { taskId },
        orderBy: {
            createdAt: "desc"
        }
    });

};