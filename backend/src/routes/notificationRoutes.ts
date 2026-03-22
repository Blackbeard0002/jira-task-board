// bell icon stuff — each user only sees their own rows from db
import express from "express";
import { getNotifications, markRead } from "../controllers/notificationController";
import { authenticate } from "../middlewares/authMiddleware";

const router = express.Router();

router.get("/", authenticate, getNotifications);

router.patch("/:id/read", authenticate, markRead);

export default router;