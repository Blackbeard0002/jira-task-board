// kanban columns (todo column, in progress, etc) — only project admin can edit structure
import express from "express";
import { create, list, rename, remove, reorder } from "../controllers/columnController";
import { authenticate } from "../middlewares/authMiddleware";
import { requireProjectRole } from "../middlewares/authorize";

const router = express.Router();

router.post("/", authenticate, requireProjectRole(["ADMIN"]), create);
router.get("/:boardId", authenticate, list);

router.put("/:columnId", authenticate, requireProjectRole(["ADMIN"]), rename);
router.delete("/:columnId", authenticate, requireProjectRole(["ADMIN"]), remove);
router.patch("/:columnId/reorder", authenticate, requireProjectRole(["ADMIN"]), reorder);

export default router;