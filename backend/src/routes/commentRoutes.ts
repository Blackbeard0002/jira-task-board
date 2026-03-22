import express from "express";
import { create, list, update, remove } from "../controllers/commentController";
import { authenticate } from "../middlewares/authMiddleware";

const router = express.Router();

router.post("/", authenticate, create);

router.get("/task/:taskId", authenticate, list);
router.put("/:commentId", update);
router.delete("/:commentId", remove);

export default router;