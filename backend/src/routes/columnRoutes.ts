import express from "express";
import { create, list } from "../controllers/columnController";
import { authenticate } from "../authMiddleware";

const router = express.Router();

router.post("/", authenticate, create);
router.get("/:boardId", authenticate, list);

export default router;