import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
    getNotifications,
    getNotificationById,
    createNotification,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    deleteAllNotifications,
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", protect, getNotifications);
router.get("/:id", protect, getNotificationById);
router.post("/", protect, createNotification);
router.put("/read/:id", protect, markNotificationRead);
router.put("/read-all", protect, markAllNotificationsRead);
router.delete("/:id", protect, deleteNotification);
router.delete("/", protect, deleteAllNotifications);

export default router;
