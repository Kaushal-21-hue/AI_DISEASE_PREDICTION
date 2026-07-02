import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    downloadReport,
    getReports,
} from "../controllers/reportController.js";

const router = express.Router();

router.get(
    "/:predictionId",
    protect,
    downloadReport
);

router.get(
    "/",
    protect,
    getReports
);

export default router;

