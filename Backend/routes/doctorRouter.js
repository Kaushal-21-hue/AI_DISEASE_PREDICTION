import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    getDoctorsByDisease,
} from "../controllers/doctorController.js";

const router =
    express.Router();

router.get(
    "/",
    // protect is optional; frontend currently doesn’t attach token for doctors.
    // If you want it protected, uncomment protect.
    // protect,
    getDoctorsByDisease
);

export default router;

