import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
    getSettings,
    updateSettings,
    updatePassword,
    updateEmail,
    uploadProfilePicture,
    deleteAccount,
    logoutAllDevices,
    getSecurity,
    updateSecurity,
    downloadHealthData,
    deleteMedicalHistory,
} from "../controllers/settingsController.js";

const router = express.Router();

router.get("/profile", protect, getSettings);
router.put("/profile", protect, updateSettings);
router.post("/profile/upload", protect, uploadProfilePicture);
router.put("/password", protect, updatePassword);
router.put("/email", protect, updateEmail);
router.delete("/account", protect, deleteAccount);
router.post("/logout-all", protect, logoutAllDevices);
router.get("/security", protect, getSecurity);
router.put("/security", protect, updateSecurity);
router.post("/security/download", protect, downloadHealthData);
router.delete("/security/history", protect, deleteMedicalHistory);

export default router;
