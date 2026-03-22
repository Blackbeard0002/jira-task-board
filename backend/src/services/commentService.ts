import prisma from "../prisma";

// comments + @mentions — notifies matched user / assignee, not whole project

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
    // super basic @Name parsing — matches word chars only
    const mentions = content.match(/@(\w+)/g);

    if (mentions) {
        for (const mention of mentions) {
            const username = mention.substring(1);

            const user = await prisma.user.findFirst({
                where: {
                    name: username,
                },
            });

            // dont notify yourself if u @ yourself lol
            if (user && user.id != userId) {
                await prisma.notification.create({
                    data: {
                        userId: user.id,
                        message: "You were mentioned in a comment",
                    },
                });
            }
        }
    }

    const task = await prisma.task.findUnique({
        where: { id: taskId },
    });

    // ping whoever owns the task (if any)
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

// thread under one task, oldest at top feels natural for chat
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

    // only author can edit (not mod/admin shortcut in v1)
    if (comment.userId !== userId) {
        throw new Error("Unauthorized");
    }
    await prisma.auditLog.create({
        data: {
            taskId: comment.taskId,
            action: "COMMENT_UPDATED",
            oldValue: comment.content,
            newValue: content
        },
    });
    const updated = await prisma.comment.update({
        where: { id: commentId },
        data: { content },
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

    // same rule as update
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
            oldValue: comment.content
        },
    });

    return { message: "Comment deleted" };
};