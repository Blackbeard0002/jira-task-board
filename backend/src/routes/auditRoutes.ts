// read-only history for a task (what changed over time)
import express from "express";
import { history } from "../controllers/auditController";
import { authenticate } from "../middlewares/authMiddleware";

const router = express.Router();

router.get("/task/:taskId/history", authenticate, history);

export default router;