import prisma from "../prisma";

export const createBoard = async (name: string, projectId: string) => {
    const board = await prisma.board.create({
        data: {
            name,
            projectId
        }
    });

    return board;
};

export const getBoards = async (projectId: string) => {
    return prisma.board.findMany({
        where: { projectId },
        include: {
            columns: true
        }
    });
};