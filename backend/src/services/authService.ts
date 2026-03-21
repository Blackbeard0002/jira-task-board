import bcrypt from "bcrypt";
import prisma from "../prisma";

export const registerUser = async (
    name: string,
    password: string,
    email: string
) => {
    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        throw new Error("User Already Exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: {
            name: name, password: hashedPassword, email: email,
        }
    });
    return user;
};