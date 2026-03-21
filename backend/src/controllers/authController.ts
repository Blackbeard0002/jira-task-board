import { Request, Response } from "express";
import {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
} from "../services/authService";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error occurred";
}

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;

        const user = await registerUser(name, password, email);

        res.status(201).json({
            message: "User Registered Successfully",
            user,
        });
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const result = await loginUser(email, password);

        res.status(200).json({
            message: "Login Successful",
            ...result,
        });
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

export const refreshToken = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken || typeof refreshToken !== "string") {
            return res.status(400).json({ error: "Invalid refresh token" });
        }

        const accessToken = await refreshAccessToken(refreshToken);

        res.json({ accessToken });
    } catch (error: unknown) {
        res.status(401).json({ error: getErrorMessage(error) });
    }
};

export const logout = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken || typeof refreshToken !== "string") {
            return res.status(400).json({ error: "Invalid refresh token" });
        }

        await logoutUser(refreshToken);

        res.json({
            message: "Logged out successfully",
        });
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};