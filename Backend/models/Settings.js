import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        profile: {
            fullName: { type: String, default: "" },
            email: { type: String, default: "" },
            phone: { type: String, default: "" },
            dob: { type: String, default: "" },
            gender: { type: String, default: "Prefer not to say" },
            photo: { type: String, default: "" },
            about: { type: String, default: "" },
        },
        language: { type: String, default: "English" },
        theme: {
            mode: { type: String, default: "system" },
            accent: { type: String, default: "blue" },
        },
        accessibility: {
            fontSizeIncrease: { type: Boolean, default: false },
            highContrast: { type: Boolean, default: false },
            voiceAssistance: { type: Boolean, default: false },
            textToSpeech: { type: Boolean, default: false },
            speechToText: { type: Boolean, default: false },
        },
        privacy: {
            twoFactorEnabled: { type: Boolean, default: false },
            fingerprintLogin: { type: Boolean, default: false },
            faceLogin: { type: Boolean, default: false },
            allowDataSharing: { type: Boolean, default: false },
        },
        aiPreferences: {
            enablePrediction: { type: Boolean, default: true },
            confidenceLevel: { type: String, default: "Medium" },
            enableSymptomReminder: { type: Boolean, default: true },
            autoSaveHistory: { type: Boolean, default: true },
            preferredHospitalLocation: { type: String, default: "" },
            predictionLanguage: { type: String, default: "English" },
            explanationLevel: { type: String, default: "Simple" },
        },
        emergency: {
            contactName: { type: String, default: "" },
            relationship: { type: String, default: "" },
            phone: { type: String, default: "" },
            locationSharing: { type: Boolean, default: true },
            bloodGroup: { type: String, default: "" },
            allergies: { type: String, default: "" },
            medicalConditions: { type: String, default: "" },
            medications: { type: String, default: "" },
            notes: { type: String, default: "" },
            sosEnabled: { type: Boolean, default: true },
        },
        general: {
            dateFormat: { type: String, default: "DD/MM/YYYY" },
            timeFormat: { type: String, default: "24h" },
            units: { type: String, default: "Metric" },
            appVersion: { type: String, default: "1.0.0" },
            about: { type: String, default: "AI Disease Prediction Platform" },
            privacyPolicy: { type: String, default: "Privacy-first healthcare analytics" },
            termsConditions: { type: String, default: "Use responsibly and protect your health data" },
        },
        notifications: {
            sound: { type: Boolean, default: true },
            desktop: { type: Boolean, default: true },
            email: { type: Boolean, default: true },
            sms: { type: Boolean, default: false },
            push: { type: Boolean, default: true },
        },
    },
    { timestamps: true }
);

export default mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
