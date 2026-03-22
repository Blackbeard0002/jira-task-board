import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const secret: string = process.env.JWT_SECRET as string;
        const decoded = jwt.verify(token, secret);

        req.user = decoded;

        next();
    } catch (error: unknown) {
        return res.status(401).json({ error: "Invalid token" });
    }
};