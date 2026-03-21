import { Request, Response } from "express";
import { registerUser } from "../services/authService";

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;
        const user = await registerUser(name, password, email);
        res.status(201).json({
            message: "User Registered Successfully",
            user
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({
                error: error.message
            });
        } else {
            res.status(400).json({
                error: "Unknown error occured"
            });
        }
    }
};
