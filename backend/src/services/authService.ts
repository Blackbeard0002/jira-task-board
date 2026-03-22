import bcrypt from "bcrypt";
import prisma from "../prisma";
import jwt, { JwtPayload } from "jsonwebtoken";

// signup / login logic — kept here so controllers stay thin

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
            name: name,
            password: hashedPassword,
            email: email,
            // everyone normal is USER, global admin is seeded separately (assignment thing)
            role: "USER",
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatarUrl: true,
            createdAt: true,
        },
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

    const passMatch = await bcrypt.compare(password, user.password);
    if (!passMatch) {
        throw new Error("Invalid email or password");
    }

    // short lived token in httpOnly cookie, longer refresh stored in db
    const accessToken = jwt.sign(
        {
            userId: user.id,
            role: user.role
        },
        process.env.JWT_SECRET as string,
        { expiresIn: "1h" }
    );

    const refreshToken = jwt.sign(
        {
            userId: user.id,
            role: user.role
        },
        process.env.JWT_REFRESH_SECRET as string,
        { expiresIn: "7d" }
    );

    // store refresh so we can revoke on logout
    await prisma.refreshToken.create({
        data: {
            token: refreshToken,
            userId: user.id
        }
    });
    return { accessToken, refreshToken, user };
};

export const refreshAccessToken = async (refreshToken: string) => {
    // if not in table someone logged out or token fake
    const storedToken = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
    });

    if (!storedToken) {
        throw new Error("Invalid refresh token");
    }

    const refreshSecret = process.env.JWT_REFRESH_SECRET;
    const accessSecret = process.env.JWT_SECRET;

    if (!refreshSecret || !accessSecret) {
        throw new Error("JWT secrets not configured");
    }

    const decoded = jwt.verify(refreshToken, refreshSecret) as JwtPayload;

    const newAccessToken = jwt.sign(
        { userId: decoded.userId },
        accessSecret,
        { expiresIn: "15m" }
    );

    return newAccessToken;
};

export const logoutUser = async (refreshToken: string) => {
    await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
    });
};

// used by /auth/me — never return password hash!!
export const getCurrentUser = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatarUrl: true,
        },
    });

    if (!user) throw new Error("User not found");

    return user;
};