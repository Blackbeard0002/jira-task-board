import express from "express";
import { create, list } from "../controllers/commentController";
import { authenticate } from "../authMiddleware";

const router = express.Router();

router.post("/", authenticate, create);

router.get("/task/:taskId", authenticate, list);

export default router;