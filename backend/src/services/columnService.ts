import prisma from "../prisma";

// crud for columns — delete blocked if tasks still inside (so we dont orphan stuff)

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
        orderBy: { order: "asc" }, // 1,2,3... left to right on board
        include: {
            tasks: true // handy for wip count on frontend
        }
    });
};

export const renameColumn = async (columnId: string, name: string) => {
    const column = await prisma.column.findUnique({
        where: { id: columnId },
    });

    if (!column) throw new Error("Column not found");

    return prisma.column.update({
        where: { id: columnId },
        data: { name },
    });
};

export const deleteColumn = async (columnId: string) => {
    const column = await prisma.column.findUnique({
        where: { id: columnId },
    });

    if (!column) throw new Error("Column not found");

    const tasks = await prisma.task.count({
        where: { columnId },
    });

    if (tasks > 0) {
        throw new Error("Cannot delete column with tasks");
    }

    await prisma.column.delete({
        where: { id: columnId },
    });

    return { message: "Column deleted" };
};

export const reorderColumn = async (columnId: string, newOrder: number) => {
    const column = await prisma.column.findUnique({
        where: { id: columnId },
    });

    if (!column) throw new Error("Column not found");

    return prisma.column.update({
        where: { id: columnId },
        data: { order: newOrder },
    });
};