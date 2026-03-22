import prisma from "../prisma";
import { ProjectRole } from "@prisma/client";

// db stuff for projects — creator auto becomes project ADMIN (different from global admin lol)

export const createProject = async (
    name: string,
    userId: string,
    description?: string
) => {
    const project = await prisma.project.create({
        data: {
            name,
            description: description ?? null,
            memberships: {
                create: {
                    userId,
                    role: ProjectRole.ADMIN, // project-level admin, not same as global ADMIN enum
                },
            },
        },
        include: {
            memberships: true,
        },
    });

    return project;
};

export const getProjects = async () => {
    return prisma.project.findMany({
        include: {
            memberships: true,
        },
    });
};

export const getProjectsForUser = async (
    userId: string,
    isGlobalAdmin: boolean
) => {
    if (isGlobalAdmin) {
        return getProjects();
    }
    return prisma.project.findMany({
        where: {
            memberships: {
                some: { userId },
            },
        },
        include: {
            memberships: true,
        },
    });
};

// links a user to a project with a role (viewer cant edit tasks in our app)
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
            user: true, // join user table for name/email in ui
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
        data: { archived: true }, // frontend should hide archived from default list
    });

    return updated;
};