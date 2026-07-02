import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    createPrediction,
    getHistory,
    getPrediction,
    removePrediction,
    getStats,
} from "../controllers/predictionController.js";

const router = express.Router();

// Create a new prediction
router.post("/", protect, createPrediction);

// Get prediction history
router.get("/history", protect, getHistory);

// Get statistics
router.get("/stats", protect, getStats);

// Get a specific prediction by ID
router.get("/:id", protect, getPrediction);

// Delete a prediction
router.delete("/:id", protect, removePrediction);

export default router;