import prisma from "../prisma";

const WORKFLOW: Record<string, string[]> = {
    "To Do": ["In Progress"],
    "In Progress": ["Review", "Done"],
    "Review": ["Done"],
    "Done": [],
};

export const getWorkflow = async (boardId: string) => {
    const columns = await prisma.column.findMany({
        where: { boardId },
        orderBy: { order: "asc" },
    });

    return columns.map((col) => ({
        id: col.id,
        name: col.name,
        allowedTransitions: WORKFLOW[col.name] || [],
    }));
};