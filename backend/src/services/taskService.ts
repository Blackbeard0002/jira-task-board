import prisma from "../prisma";
import { TaskType } from "@prisma/client";
import { logAction } from "./auditService";
import { createNotification } from "./notificationService";

export const createTask = async (
    title: string,
    description: string | undefined,
    columnId: string,
    type: TaskType,
    priority: number
) => {

    const column = await prisma.column.findUnique({
        where: { id: columnId },
        include: { tasks: true }
    });

    if (
        column?.wipLimit &&
        column.tasks.length >= column.wipLimit
    ) {
        throw new Error("WIP limit reached for this column");
    }

    const task = await prisma.task.create({
        data: {
            title,
            description: description ?? null,
            columnId,
            type,
            priority,
            status: "OPEN"
        }
    });

    await logAction(task.id, "TASK_CREATED");

    return task;
};

export const getColumnTasks = async (columnId: string) => {
    return prisma.task.findMany({
        where: { columnId },
        orderBy: { createdAt: "asc" }
    });
};

export const assignTask = async (taskId: string, assigneeId: string) => {

    const task = await prisma.task.update({
        where: { id: taskId },
        data: { assigneeId }
    });

    await logAction(taskId, "TASK_ASSIGNED");
    await createNotification(
        assigneeId,
        "You have been assigned a task"
    );

    return task;
};

export const moveTask = async (
    taskId: string,
    targetColumnId: string
) => {

    const task = await prisma.task.update({
        where: { id: taskId },
        data: {
            columnId: targetColumnId
        }
    });

    await logAction(taskId, "TASK_MOVED");

    return task;
};