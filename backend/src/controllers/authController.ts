// handles /auth/* — mostly just calls service + sets status codes
import { Request, Response } from "express";
import {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    getCurrentUser
} from "../services/authService";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "Unknown error occurred";
}

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;

        // service hashes password + always makes USER role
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

        const { accessToken, refreshToken } = await loginUser(email, password);

        // frontend cant read this in js (httpOnly) which is good for xss i think
        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
        });

        res.json({
            message: "Login Successful",
            refreshToken,
        });
    } catch (error: unknown) {
        res.status(400).json({
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

export const refreshToken = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken || typeof refreshToken !== "string") {
            return res.status(400).json({ error: "Invalid refresh token" });
        }

        // checks db row exists then signs fresh jwt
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

        await logoutUser(refreshToken); // removes refresh row so old token useless

        res.json({
            message: "Logged out successfully",
        });
    } catch (error: unknown) {
        res.status(400).json({ error: getErrorMessage(error) });
    }
};

interface AuthUser {
    userId: string;
}

export const me = async (req: Request, res: Response) => {
    try {
        const user = req.user as AuthUser;

        // fresh row from db (role / avatar etc)
        const currentUser = await getCurrentUser(user.userId);

        res.json(currentUser);
    } catch (error: unknown) {
        res.status(400).json({
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};