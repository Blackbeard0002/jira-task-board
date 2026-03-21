import express from "express";
import { history } from "../controllers/auditController";
import { authenticate } from "../authMiddleware";

const router = express.Router();

router.get("/task/:taskId/history", authenticate, history);

export default router;