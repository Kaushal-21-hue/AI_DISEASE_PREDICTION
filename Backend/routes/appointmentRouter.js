import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
    bookAppointment,
    cancelAppointment,
    getAppointmentById,
    getMyAppointments,
    rescheduleAppointment,
} from "../controllers/appointmentController.js";

const router = express.Router();

router.post("/book", authMiddleware, bookAppointment);
router.get("/my-appointments", authMiddleware, getMyAppointments);
router.get("/:id", authMiddleware, getAppointmentById);
router.put("/:id/cancel", authMiddleware, cancelAppointment);
router.put("/:id/reschedule", authMiddleware, rescheduleAppointment);

export default router;

