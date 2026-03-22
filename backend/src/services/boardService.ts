import prisma from "../prisma";

// when u make a board we also spawn default kanban columns (todo / in progress / etc)

export const createBoard = async (name: string, projectId: string) => {
    const board = await prisma.board.create({
        data: {
            name,
            projectId,
        },
    });

    const defaultColumns = [
        { name: "To Do", order: 1 },
        { name: "In Progress", order: 2 },
        { name: "Review", order: 3 },
        { name: "Done", order: 4 },
    ];

    // loop instead of nested create[] bc i learnt prisma relations that way first
    for (const col of defaultColumns) {
        await prisma.column.create({
            data: {
                name: col.name,
                order: col.order,
                boardId: board.id,
            },
        });
    }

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