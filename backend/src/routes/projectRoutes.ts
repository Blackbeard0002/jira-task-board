import express from "express";
import { create, list, addProjectMember, listMembers } from "../controllers/projectController";
import { authenticate } from "../authMiddleware";

const router = express.Router();

router.post("/", authenticate, create);
router.get("/", authenticate, list);
router.post("/:projectId/members", authenticate, addProjectMember);
router.get("/:projectId/members", authenticate, listMembers);

export default router;