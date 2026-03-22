import prisma from "../prisma";
import { TaskType, Priority } from "@prisma/client";
import { logAction } from "./auditService";

// big file: creating tasks, moving between columns with workflow rules, stories, assign, etc

export const createTask = async (
    title: string,
    description: string | undefined,
    columnId: string,
    type: TaskType,
    priority: Priority,
    reporterId: string,
    dueDate?: string,
    parentTaskId?: string | null
) => {
    // subtasks link to a STORY only (ta kept asking about this)
    if (parentTaskId) {
        if (type === "STORY") {
            throw new Error("Stories cannot have a parent task");
        }
        const parent = await prisma.task.findUnique({
            where: { id: parentTaskId },
        });
        if (!parent) {
            throw new Error("Parent task not found");
        }
        if (parent.type !== "STORY") {
            throw new Error("parentTaskId must reference a story");
        }
    }

    let finalColumnId: string | null = columnId;

    // stories dont sit on a column in our model (they float / aggregate child tasks)
    if (type === "STORY") {
        finalColumnId = null;
    }

    if (finalColumnId) {
        const column = await prisma.column.findUnique({
            where: { id: finalColumnId },
            include: { tasks: true },
        });

        // wip = max tasks allowed in that column (jira style)
        if (column?.wipLimit && column.tasks.length >= column.wipLimit) {
            throw new Error("WIP limit reached for this column");
        }
    }

    const task = await prisma.task.create({
        data: {
            title,
            description: description ?? null,
            columnId: finalColumnId,
            type,
            priority,
            reporterId,
            status: "To Do",
            dueDate: dueDate ? new Date(dueDate) : null,
            parentTaskId: parentTaskId ?? null,
        },
    });
    // only notify the person who created it (not a broadcast to whole team)
    await prisma.notification.create({
        data: {
            userId: reporterId,
            message: "Task created successfully",
        },
    });

    await logAction(task.id, "TASK_CREATED");

    return task;
};

export const getColumnTasks = async (columnId: string) => {
    return prisma.task.findMany({
        where: { columnId, closedAt: null },
        orderBy: { createdAt: "asc" },
    });
};

// sets assignee + writes audit + notifies that one user
export const assignTask = async (taskId: string, assigneeId: string) => {
    const task = await prisma.task.findUnique({
        where: { id: taskId },
        include: {
            column: {
                include: { board: true },
            },
        },
    });

    if (!task) throw new Error("Task not found");

    if (!task.columnId || !task.column) {
        throw new Error("Task must belong to a column to assign");
    }

    const projectId = task.column.board.projectId;
    const membership = await prisma.projectMembership.findUnique({
        where: {
            userId_projectId: {
                userId: assigneeId,
                projectId,
            },
        },
    });

    // cant assign random users outside the project
    if (!membership) {
        throw new Error("Assignee must be a member of the task's project");
    }

    const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: { assigneeId },
    });

    await prisma.auditLog.create({
        data: {
            taskId,
            action: "ASSIGNEE_CHANGE",
            oldValue: task.assigneeId || "",
            newValue: assigneeId,
        },
    });

    await prisma.notification.create({
        data: {
            userId: assigneeId,
            message: "You have been assigned a task",
        },
    });

    return updatedTask;
};

// which column names ur allowed to drag to next — stops skipping steps
const WORKFLOW: Record<string, string[]> = {
    "To Do": ["In Progress"],
    "In Progress": ["Review", "Done"],
    "Review": ["Done"],
    "Done": [],
};

// when a child task moves, story status rolls up (rough jira behaviour)
const updateStoryStatus = async (storyId: string) => {
    const childTasks = await prisma.task.findMany({
        where: { parentTaskId: storyId },
    });

    if (childTasks.length === 0) return;

    const statuses = childTasks.map((t) => t.status);

    let newStatus = "To Do";

    if (statuses.every((s) => s === "Done")) {
        newStatus = "Done";
    } else if (statuses.some((s) => s === "In Progress" || s === "Review")) {
        newStatus = "In Progress";
    }

    await prisma.task.update({
        where: { id: storyId },
        data: {
            status: newStatus,
        },
    });
};

// drag task to another column but only if workflow allows + wip ok
export const moveTask = async (taskId: string, targetColumnId: string) => {
    const task = await prisma.task.findUnique({
        where: { id: taskId },
        include: { column: true },
    });

    if (!task) throw new Error("Task not found");

    const targetColumn = await prisma.column.findUnique({
        where: { id: targetColumnId },
    });

    if (!targetColumn) throw new Error("Target column not found");

    if (task.type === "STORY") {
        throw new Error("Stories cannot be moved manually");
    }
    if (!task.column) {
        throw new Error("Task is not assigned to any column");
    }
    const currentStatus = task.column.name;
    const nextStatus = targetColumn.name;

    // compare column *names* bc thats how we encoded status here (bit hacky ngl)
    if (!WORKFLOW[currentStatus]?.includes(nextStatus)) {
        throw new Error(`Invalid transition: ${currentStatus} → ${nextStatus}`);
    }

    const count = await prisma.task.count({
        where: {
            columnId: targetColumnId,
            type: { not: "STORY" },
        },
    });

    if (targetColumn.wipLimit && count >= targetColumn.wipLimit) {
        throw new Error("WIP limit exceeded");
    }

    const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: {
            columnId: targetColumnId,
            status: nextStatus,
            resolvedAt: nextStatus === "Done" ? new Date() : task.resolvedAt,
        },
    });
    if (task.parentTaskId) {
        await updateStoryStatus(task.parentTaskId);
    }

    await prisma.auditLog.create({
        data: {
            taskId,
            action: "STATUS_CHANGE",
            oldValue: currentStatus,
            newValue: nextStatus,
        },
    });

    // ping assignee only if there is one
    if (task.assigneeId) {
        await prisma.notification.create({
            data: {
                userId: task.assigneeId,
                message: `Task moved to ${nextStatus}`,
            },
        });
    }

    return updatedTask;
};

export const updateTask = async (
    taskId: string,
    data: {
        title?: string;
        description?: string;
        priority?: Priority;
    }
) => {
    const task = await prisma.task.findUnique({
        where: { id: taskId },
    });

    if (!task) throw new Error("Task not found");

    const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data,
    });

    await prisma.auditLog.create({
        data: {
            taskId,
            action: "TASK_UPDATED",
            oldValue: JSON.stringify(task),
            newValue: JSON.stringify(updatedTask)
        },
    });
    // one row, one user id — assignee if exists else reporter
    await prisma.notification.create({
        data: {
            userId: task.assigneeId || task.reporterId,
            message: "Task updated",
        },
    });

    return updatedTask;
};

// not a real delete — we stamp closedAt so lists can filter it out
export const deleteTask = async (taskId: string) => {
    const task = await prisma.task.findUnique({
        where: { id: taskId },
    });

    if (!task) throw new Error("Task not found");

    const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: {
            closedAt: new Date(),
        },
    });

    await prisma.auditLog.create({
        data: {
            taskId,
            action: "TASK_CLOSED",
            oldValue: JSON.stringify(task)
        },
    });

    return updatedTask;
};

export const getBoardTasks = async (boardId: string) => {
    return prisma.task.findMany({
        where: {
            column: {
                boardId: boardId,
            },
            closedAt: null,
            parentTaskId: null, // dont double list subtasks on the main board
            type: {
                not: "STORY",
            },
        },
        include: {
            column: true,
        },
        orderBy: { createdAt: "asc" }
    });
};

export const getStories = async (projectId: string) => {
    return prisma.task.findMany({
        where: {
            type: "STORY",
            // only stories that actually have work tied to this project (via a child on a board col)
            childTasks: {
                some: {
                    column: {
                        board: {
                            projectId: projectId,
                        },
                    },
                },
            },
        },
        include: {
            childTasks: true,
        },
        orderBy: { createdAt: "asc" },
    });
};

// all tasks that point at this story as parent
export const getStoryTasks = async (storyId: string) => {
    return prisma.task.findMany({
        where: {
            parentTaskId: storyId,
        },
        orderBy: { createdAt: "asc" },
    });
};