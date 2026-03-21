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