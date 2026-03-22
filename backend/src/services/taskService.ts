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
        where: { columnId },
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
        },
    });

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

    await prisma.task.delete({
        where: { id: taskId },
    });

    await prisma.auditLog.create({
        data: {
            taskId,
            action: "TASK_DELETED",
        },
    });
    if (task.assigneeId) {
        await prisma.notification.create({
            data: {
                userId: task.assigneeId,
                message: "Task deleted",
            },
        });
    }

    return { message: "Task deleted successfully" };
};