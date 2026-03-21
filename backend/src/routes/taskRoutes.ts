import express from "express";
import {
    create,
    list,
    assign,
    move
} from "../controllers/taskController";
import { authenticate } from "../authMiddleware";

const router = express.Router();

router.post("/", authenticate, create);

router.get("/column/:columnId", authenticate, list);

router.patch("/:taskId/assign", authenticate, assign);

router.patch("/:taskId/move", authenticate, move);

export default router;