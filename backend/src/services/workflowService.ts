import prisma from "../prisma";

// duplicate of taskService idea — kept here so GET workflow doesnt import the whole task file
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

    // shape it nice for react or whatever
    return columns.map((col) => ({
        id: col.id,
        name: col.name,
        allowedTransitions: WORKFLOW[col.name] || [],
    }));
};