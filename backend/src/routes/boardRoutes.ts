// boards live inside a project; also board-level task lists + workflow endpoint
import express from "express";
import { create, list } from "../controllers/boardController";
import { authenticate } from "../middlewares/authMiddleware";
import { requireProjectRole } from "../middlewares/authorize";
import { getWorkflowController } from "../controllers/workflowController";
import { getStoryTasksController, getBoardTasksController } from "../controllers/taskController";

const router = express.Router();

router.post("/", authenticate, requireProjectRole(["ADMIN"]), create);
router.get("/:projectId", authenticate, list); // all boards for that project id
router.get("/:boardId/workflow", authenticate, getWorkflowController); // allowed moves for ui

router.get("/:boardId/tasks", authenticate, requireProjectRole(["ADMIN", "MEMBER", "VIEWER"]), getBoardTasksController);
// put /stories before /:boardId would matter if paths clash — this one is explicit prefix
router.get("/stories/:storyId/tasks", authenticate, requireProjectRole(["ADMIN", "MEMBER", "VIEWER"]), getStoryTasksController);

export default router;