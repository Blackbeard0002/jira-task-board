import express from "express";
import { create, list } from "../controllers/boardController";
import { authenticate } from "../middlewares/authMiddleware";
import { requireProjectRole } from "../middlewares/authorize";
import { getWorkflowController } from "../controllers/workflowController";
import { getStoryTasksController, getBoardTasksController } from "../controllers/taskController";

const router = express.Router();

router.post("/", authenticate, requireProjectRole(["ADMIN"]), create);
router.get("/:projectId", authenticate, list);
router.get("/:boardId/workflow", authenticate, getWorkflowController);

router.get("/:boardId/tasks", authenticate, requireProjectRole(["ADMIN", "MEMBER", "VIEWER"]), getBoardTasksController);
router.get("/stories/:storyId/tasks", authenticate, requireProjectRole(["ADMIN", "MEMBER", "VIEWER"]), getStoryTasksController);

export default router;