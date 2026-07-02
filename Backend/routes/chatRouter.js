import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    postMessage,
    getHistory,
    clearChat,
} from "../controllers/chatController.js";

const router = express.Router();

router.post("/message", protect, postMessage);
router.get("/history", protect, getHistory);
router.delete("/clear", protect, clearChat);

export default router;

