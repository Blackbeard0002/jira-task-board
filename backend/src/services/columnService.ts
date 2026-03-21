import prisma from "../prisma";

export const createColumn = async (
    name: string,
    boardId: string,
    order: number,
    wipLimit?: number
) => {
    return prisma.column.create({
        data: {
            name,
            boardId,
            order,
            wipLimit: wipLimit ?? null
        }
    });
};

export const getColumns = async (boardId: string) => {
    return prisma.column.findMany({
        where: { boardId },
        orderBy: { order: "asc" },
        include: {
            tasks: true
        }
    });
};