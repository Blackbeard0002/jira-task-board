import express from "express";
import { create, list } from "../controllers/projectController";
import { authenticate } from "../authMiddleware";

const router = express.Router();

router.post("/", authenticate, create);
router.get("/", authenticate, list);

export default router;