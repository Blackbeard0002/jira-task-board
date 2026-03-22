// main task crud + assign/move; GET /tasks/column/:id lists tasks in one column
import express from "express";
import { create, list, assign, move, update, remove, getBoardTasksController } from "../controllers/taskController";
import { authenticate } from "../middlewares/authMiddleware";
import { requireProjectRole } from "../middlewares/authorize";

const router = express.Router();

router.post("/", authenticate, requireProjectRole(["ADMIN", "MEMBER"]), create);

router.get("/column/:columnId", authenticate, list);

router.patch("/:taskId/assign", authenticate, requireProjectRole(["ADMIN", "MEMBER"]), assign);

router.put("/:taskId/move", authenticate, requireProjectRole(["ADMIN", "MEMBER"]), move);
router.put("/:taskId", authenticate, requireProjectRole(["ADMIN", "MEMBER"]), update);
router.delete("/:taskId", authenticate, requireProjectRole(["ADMIN"]), remove); // only admin can hard delete-ish
router.get("/:boardId/tasks", authenticate, requireProjectRole(["ADMIN", "MEMBER", "VIEWER"]), getBoardTasksController);

export default router;