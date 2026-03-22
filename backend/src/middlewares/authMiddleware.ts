import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { GlobalRole } from "@prisma/client";

interface JwtPayload {
    userId: string;
    role: GlobalRole;
}

// runs before protected routes — if no valid jwt cookie u get 401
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

        // jwt.verify throws if tampered / expired
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET!
        ) as JwtPayload;

        // attach to req so controllers know who is calling
        req.user = {
            userId: decoded.userId,
            role: decoded.role,
        };

        next();
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }
};