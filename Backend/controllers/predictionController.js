import {
    createPredictionRecord,
    getPredictionHistory,
    getPredictionById,
    deletePrediction,
    getPredictionStats,
} from "../services/predictionService.js";

/**
 * Create a new prediction
 * POST /api/predict
 */
export const createPrediction = async (req, res) => {
    try {
        console.log("Incoming Request:", req.body);
        console.log("createPrediction: req.user=", req.user ? req.user._id : null);
        console.log("createPrediction: auth header=", req.headers.authorization);

        const prediction = await createPredictionRecord(req.user._id, req.body);
        console.log("Saved Prediction:", prediction);
        res.status(201).json(prediction);
    } catch (error) {
        console.error("Prediction error:", error.message);
        console.error("Error details:", error);
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            message: error.message || "Failed to create prediction",
            error: process.env.NODE_ENV === "development" ? error.toString() : undefined,
        });
    }
};

/**
 * Get prediction history for the logged-in user
 * GET /api/predict/history or /api/history
 */
export const getHistory = async (req, res) => {
    try {
        const limit = req.query.limit || 10;
        const skip = req.query.skip || 0;

        const history = await getPredictionHistory(req.user._id, {
            limit,
            skip,
            sortBy: "createdAt",
            order: -1,
        });

        res.json(history);
    } catch (error) {
        res.status(500).json({
            message: error.message || "Failed to retrieve history",
        });
    }
};

/**
 * Get a specific prediction by ID
 * GET /api/predict/:id
 */
export const getPrediction = async (req, res) => {
    try {
        const prediction = await getPredictionById(req.params.id, req.user._id);
        res.json(prediction);
    } catch (error) {
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            message: error.message || "Failed to retrieve prediction",
        });
    }
};

/**
 * Delete a prediction
 * DELETE /api/predict/:id
 */
export const removePrediction = async (req, res) => {
    try {
        await deletePrediction(req.params.id, req.user._id);
        res.json({
            message: "Prediction deleted successfully",
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({
            message: error.message || "Failed to delete prediction",
        });
    }
};

/**
 * Get prediction statistics for the user
 * GET /api/predict/stats
 */
export const getStats = async (req, res) => {
    try {
        const stats = await getPredictionStats(req.user._id);
        res.json(stats);
    } catch (error) {
        res.status(500).json({
            message: error.message || "Failed to retrieve statistics",
        });
    }
};