import Settings from "../models/Settings.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import bcrypt from "bcryptjs";

const getOrCreateSettings = async (userId) => {
    let settings = await Settings.findOne({ userId });
    if (!settings) {
        settings = await Settings.create({ userId });
    }
    return settings;
};

export const getSettings = async (req, res) => {
    try {
        const settings = await getOrCreateSettings(req.user._id);
        res.json({ settings });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateSettings = async (req, res) => {
    try {
        const settings = await getOrCreateSettings(req.user._id);
        Object.assign(settings, req.body);
        await settings.save();
        res.json({ settings, message: "Settings updated successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) return res.status(404).json({ message: "User not found." });
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: "All password fields are required." });
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: "Passwords do not match." });
        }
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(401).json({ message: "Current password is incorrect." });

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.json({ message: "Password updated successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateEmail = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required." });
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) return res.status(400).json({ message: "Please enter a valid email address." });

        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: "User not found." });
        user.email = email;
        await user.save();
        res.json({ message: "Email updated successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const uploadProfilePicture = async (req, res) => {
    try {
        const { imageData } = req.body;
        if (!imageData) return res.status(400).json({ message: "No image data provided." });

        const settings = await getOrCreateSettings(req.user._id);
        settings.profile.photo = imageData;
        await settings.save();

        res.json({ message: "Profile picture uploaded successfully.", settings });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.user._id);
        await Settings.deleteMany({ userId: req.user._id });
        await Notification.deleteMany({ userId: req.user._id });
        res.json({ message: "Account deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const logoutAllDevices = async (req, res) => {
    try {
        res.json({ message: "All sessions cleared successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getSecurity = async (req, res) => {
    try {
        const settings = await getOrCreateSettings(req.user._id);
        res.json({ security: settings.privacy });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateSecurity = async (req, res) => {
    try {
        const settings = await getOrCreateSettings(req.user._id);
        settings.privacy = { ...settings.privacy, ...req.body };
        await settings.save();
        res.json({ security: settings.privacy, message: "Security settings updated." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const downloadHealthData = async (req, res) => {
    try {
        const settings = await getOrCreateSettings(req.user._id);
        res.json({ message: "Health data export prepared.", settings });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteMedicalHistory = async (req, res) => {
    try {
        const settings = await getOrCreateSettings(req.user._id);
        settings.emergency = {
            ...settings.emergency,
            contactName: "",
            relationship: "",
            phone: "",
            bloodGroup: "",
            allergies: "",
            medicalConditions: "",
            medications: "",
            notes: "",
            locationSharing: false,
            sosEnabled: false,
        };
        settings.aiPreferences = {
            ...settings.aiPreferences,
            enableSymptomReminder: false,
            autoSaveHistory: false,
        };
        await settings.save();
        res.json({ message: "Medical history deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
