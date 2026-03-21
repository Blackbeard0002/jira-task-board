import bcrypt from "bcrypt";
import prisma from "../prisma";
import jwt from "jsonwebtoken";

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

export const loginUser = async (email: string, password: string) => {
    const user = await prisma.user.findUnique({
        where: {
            email: email
        }
    });

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const passMatch = bcrypt.compare(password, user.password);
    if (!passMatch) {
        throw new Error("Invalid email or password");
    }

    const accessToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET as string,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_REFRESH_SECRET as string,
        { expiresIn: "7d" }
    );

    await prisma.refreshToken.create({
        data: {
            token: refreshToken,
            userId: user.id
        }
    });
    return { accessToken, refreshToken, user };
};