// login/signup stuff — only logout+me need jwt bc u already need to be logged in
import express from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { register, login, refreshToken, logout, me } from "../controllers/authController";

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshToken); // gets new access token from refresh body
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, me); // who am i (profile)

export default router;