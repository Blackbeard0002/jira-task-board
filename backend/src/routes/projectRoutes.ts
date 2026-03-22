import express from "express";
import { create, list, addProjectMember, listMembers, update, archive } from "../controllers/projectController";
import { authenticate } from "../middlewares/authMiddleware";
import { requireProjectRole } from "../middlewares/authorize";
import { getStoriesController } from "../controllers/taskController";

const router = express.Router();

router.post("/", authenticate, create);
router.get("/", authenticate, list);
router.get(
    "/:projectId/stories",
    authenticate,
    requireProjectRole(["ADMIN", "MEMBER", "VIEWER"]),
    getStoriesController
);
router.post("/:projectId/members", authenticate, requireProjectRole(["ADMIN"]), addProjectMember);
router.get("/:projectId/members", authenticate, listMembers);
router.put("/:projectId", authenticate, update);
router.patch("/:projectId/archive", authenticate, archive);

export default router;