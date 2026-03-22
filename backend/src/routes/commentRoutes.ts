// comments on tasks — viewers can read? we only have list with auth, edit needs member+
import express from "express";
import { create, list, update, remove } from "../controllers/commentController";
import { authenticate } from "../middlewares/authMiddleware";
import { requireProjectRole } from "../middlewares/authorize";

const router = express.Router();

router.post("/", authenticate, requireProjectRole(["ADMIN", "MEMBER"]), create);

router.get("/task/:taskId", authenticate, list);
router.put("/:commentId", requireProjectRole(["ADMIN", "MEMBER"]), update);
router.delete("/:commentId", requireProjectRole(["ADMIN", "MEMBER"]), remove);

export default router;