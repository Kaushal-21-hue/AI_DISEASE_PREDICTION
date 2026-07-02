import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
    getHistory,
    getPrediction,
    removePrediction,
    getStats,
} from "../controllers/predictionController.js";

const router = express.Router();

router.get("/", protect, getHistory);
router.get("/stats", protect, getStats);
router.get("/:id", protect, getPrediction);
router.delete("/:id", protect, removePrediction);

export default router;
