import express from "express";
import { create, list } from "../controllers/boardController";
import { authenticate } from "../middlewares/authMiddleware";

const router = express.Router();

router.post("/", authenticate, create);
router.get("/:projectId", authenticate, list);

export default router;