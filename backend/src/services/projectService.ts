import prisma from "../prisma";
import { ProjectRole } from "@prisma/client";

export const createProject = async (
    name: string,
    userId: string,
    description?: string
) => {
    return prisma.project.create({
        data: {
            name,
            description: description ?? null, // ✅ FIX
            memberships: {
                create: {
                    userId,
                    role: "ADMIN",
                },
            },
        },
    });
};

export const getProjects = async () => {
    return prisma.project.findMany({
        include: {
            memberships: true,
        },
    });
};

export const addMember = async (
    projectId: string,
    userId: string,
    role: ProjectRole
) => {
    const membership = await prisma.projectMembership.create({
        data: {
            projectId,
            userId,
            role,
        },
    });

    return membership;
};

export const getProjectMembers = async (projectId: string) => {
    return prisma.projectMembership.findMany({
        where: { projectId },
        include: {
            user: true,
        },
    });
};

export const updateProject = async (
    projectId: string,
    data: {
        name?: string;
    }
) => {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
    });

    if (!project) throw new Error("Project not found");

    const updated = await prisma.project.update({
        where: { id: projectId },
        data,
    });

    return updated;
};

export const archiveProject = async (projectId: string) => {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
    });

    if (!project) throw new Error("Project not found");

    const updated = await prisma.project.update({
        where: { id: projectId },
        data: { archived: true },
    });

    return updated;
};