import prisma from "../prisma";
import { ProjectRole } from "@prisma/client";

export const createProject = async (name: string, userId: string) => {
    const project = await prisma.project.create({
        data: {
            name,
            memberships: {
                create: {
                    userId,
                    role: ProjectRole.ADMIN,
                },
            },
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