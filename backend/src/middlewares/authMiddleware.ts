import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { GlobalRole } from "@prisma/client";

interface JwtPayload {
    userId: string;
    role: GlobalRole;
}

export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = req.cookies?.accessToken;

        if (!token) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET!
        ) as JwtPayload;

        req.user = {
            userId: decoded.userId,
            role: decoded.role,
        };

        next();
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }
};