import express from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { register, login, refreshToken, logout, me } from "../controllers/authController";

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, me);

export default router;