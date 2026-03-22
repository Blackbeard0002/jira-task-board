import prisma from "../prisma";

export const createComment = async (
    taskId: string,
    userId: string,
    content: string
) => {

    const comment = await prisma.comment.create({
        data: {
            taskId,
            userId,
            content
        }
    });

    const task = await prisma.task.findUnique({
        where: { id: taskId },
    });

    if (task?.assigneeId) {
        await prisma.notification.create({
            data: {
                userId: task.assigneeId,
                message: "New comment on your task",
            },
        });
    }

    await prisma.auditLog.create({
        data: {
            taskId,
            action: "COMMENT_ADDED",
        },
    });

    return comment;
};

export const getTaskComments = async (taskId: string) => {

    return prisma.comment.findMany({
        where: { taskId },
        include: {
            user: true
        },
        orderBy: {
            createdAt: "asc"
        }
    });

};

export const updateComment = async (
    commentId: string,
    content: string,
    userId: string
) => {
    const comment = await prisma.comment.findUnique({
        where: { id: commentId },
    });

    if (!comment) throw new Error("Comment not found");

    if (comment.userId !== userId) {
        throw new Error("Unauthorized");
    }

    const updated = await prisma.comment.update({
        where: { id: commentId },
        data: { content },
    });

    await prisma.auditLog.create({
        data: {
            taskId: comment.taskId,
            action: "COMMENT_UPDATED",
        },
    });

    return updated;
};

export const deleteComment = async (
    commentId: string,
    userId: string
) => {
    const comment = await prisma.comment.findUnique({
        where: { id: commentId },
    });

    if (!comment) throw new Error("Comment not found");

    if (comment.userId !== userId) {
        throw new Error("Unauthorized");
    }

    await prisma.comment.delete({
        where: { id: commentId },
    });


    await prisma.auditLog.create({
        data: {
            taskId: comment.taskId,
            action: "COMMENT_DELETED",
        },
    });

    return { message: "Comment deleted" };
};