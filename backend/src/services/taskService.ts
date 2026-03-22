import prisma from "../prisma";
import { TaskType, Priority } from "@prisma/client";
import { logAction } from "./auditService";

export const createTask = async (
    title: string,
    description: string | undefined,
    columnId: string,
    type: TaskType,
    priority: Priority,
    reporterId: string,
    dueDate?: string
) => {
    const column = await prisma.column.findUnique({
        where: { id: columnId },
        include: { tasks: true },
    });

    if (column?.wipLimit && column.tasks.length >= column.wipLimit) {
        throw new Error("WIP limit reached for this column");
    }

    const task = await prisma.task.create({
        data: {
            title,
            description: description ?? null,
            columnId,
            type,
            priority,
            reporterId,
            status: "To Do",
            dueDate: dueDate ? new Date(dueDate) : null,
        },
    });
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

export const assignTask = async (taskId: string, assigneeId: string) => {
    const task = await prisma.task.findUnique({
        where: { id: taskId },
    });

    if (!task) throw new Error("Task not found");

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

const WORKFLOW: Record<string, string[]> = {
    "To Do": ["In Progress"],
    "In Progress": ["Review", "Done"],
    "Review": ["Done"],
    "Done": [],
};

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

    const currentStatus = task.column.name;
    const nextStatus = targetColumn.name;

    if (!WORKFLOW[currentStatus]?.includes(nextStatus)) {
        throw new Error(`Invalid transition: ${currentStatus} → ${nextStatus}`);
    }

    if (task.type === "STORY") {
        throw new Error("Stories cannot be moved manually");
    }

    const count = await prisma.task.count({
        where: { columnId: targetColumnId },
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
    await prisma.notification.create({
        data: {
            userId: task.assigneeId || task.reporterId,
            message: "Task updated",
        },
    });

    return updatedTask;
};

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
        },
        include: {
            column: true,
        },
        orderBy: { createdAt: "asc" }
    });
};

// Get all stories in a board
export const getStories = async (boardId: string) => {
    return prisma.task.findMany({
        where: {
            type: "STORY",
            column: {
                boardId,
            },
        },
        orderBy: { createdAt: "asc" },
    });
};

// Get children of a story
export const getStoryTasks = async (storyId: string) => {
    return prisma.task.findMany({
        where: {
            parentTaskId: storyId,
        },
        orderBy: { createdAt: "asc" },
    });
};