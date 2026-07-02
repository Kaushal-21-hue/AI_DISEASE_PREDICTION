import { predictDisease } from "./mlService.js";
import Prediction from "../models/prediction.js";
import { getRiskLevel, formatConfidence } from "../utils/riskUtils.js";
import { generateRecommendations } from "../services/recommendationService.js";

const doctorByDisease = {
    "Heart Disease": "Cardiologist",
    Diabetes: "Endocrinologist",
    Cancer: "Oncologist",
    "Liver Disease": "Hepatologist",
    "Kidney Disease": "Nephrologist",
};

const normalizeDiseaseName = (disease) => {
    if (!disease) return "Unknown";
    const mapping = {
        diabetes: "Diabetes",
        heart: "Heart Disease",
        cancer: "Cancer",
        liver: "Liver Disease",
        kidney: "Kidney Disease",
    };

    return mapping[disease.toLowerCase()] || disease;
};

const normalizePredictionLabel = (disease, rawPrediction) => {
    const value = String(rawPrediction).trim();

    if (!disease) return value || "Unknown";
    if (disease === "Cancer") {
        if (value === "1" || value.toLowerCase() === "m" || value.toLowerCase() === "malignant") {
            return "Cancer";
        }
        return "No Cancer";
    }

    if (disease === "Diabetes" || disease === "Heart Disease") {
        if (value === "1" || value.toLowerCase() === "positive" || value.toLowerCase() === "at risk") {
            return "Positive";
        }
        return "Negative";
    }

    return value || "Unknown";
};

export const validatePredictionInput = (payload) => {
    const errors = [];

    if (!payload) {
        errors.push("Payload is required");
        return { valid: false, errors };
    }

    if (!payload.disease) {
        errors.push("Disease type is required (diabetes, heart, cancer, liver, or kidney)");
    }

    if (!payload.symptoms) {
        errors.push("Symptoms are required");
    } else if (Array.isArray(payload.symptoms) && payload.symptoms.length === 0) {
        errors.push("At least one symptom is required");
    } else if (typeof payload.symptoms === "string" && payload.symptoms.trim().length === 0) {
        errors.push("Symptoms cannot be empty");
    }

    return { valid: errors.length === 0, errors };
};

export const getPrediction = async (payload) => {
    try {
        const validation = validatePredictionInput(payload);
        if (!validation.valid) {
            const error = new Error(validation.errors.join("; "));
            error.statusCode = 400;
            throw error;
        }

        console.log("Requesting ML prediction for payload:", payload);
        const result = await predictDisease(payload);
        console.log("ML normalized result:", result);

        if (!result) {
            throw new Error("No prediction result received from ML service");
        }

        const disease = normalizeDiseaseName(result.disease || payload.disease);
        const confidence = formatConfidence(result.confidence ?? result.probability ?? 0);
        const riskLevel = getRiskLevel(confidence).level;
        const recommendedDoctor = doctorByDisease[disease] || "General Physician";
        const recommendations = generateRecommendations(disease);
        const predictionValue = normalizePredictionLabel(disease, result.prediction);

        return {
            disease,
            prediction: predictionValue,
            confidence,
            riskLevel,
            riskScore: confidence,
            risk_score: confidence,
            recommendedDoctor,
            recommendations,
            recommendation: recommendations[0] || "",
            explanation: result.explanation || [],
            inputs: payload,
            timestamp: new Date(),
        };
    } catch (error) {
        console.error("Prediction error:", error.message);
        const err = new Error(error.message || "Failed to get prediction");
        err.statusCode = error.statusCode || 500;
        throw err;
    }
};

export const savePrediction = async (userId, predictionData) => {
    try {
        const prediction = await Prediction.create({
            userId,
            disease: predictionData.disease,
            prediction: predictionData.prediction,
            confidence: predictionData.confidence,
            riskLevel: predictionData.riskLevel,
            inputs: predictionData.inputs,
            recommendedDoctor: predictionData.recommendedDoctor,
            recommendations: predictionData.recommendations,
        });

        return prediction;
    } catch (error) {
        console.error("Database save error:", error.message);
        throw new Error(`Failed to save prediction: ${error.message}`);
    }
};

export const createPredictionRecord = async (userId, payload) => {
    try {
        const predictionData = await getPrediction(payload);
        console.log("Prepared prediction data for save:", predictionData);
        const savedPrediction = await savePrediction(userId, predictionData);
        console.log("Saved Prediction:", savedPrediction);

        return {
            id: savedPrediction._id,
            userId: savedPrediction.userId,
            disease: savedPrediction.disease,
            prediction: savedPrediction.prediction,
            confidence: savedPrediction.confidence,
            riskLevel: savedPrediction.riskLevel,
            recommendedDoctor: savedPrediction.recommendedDoctor,
            recommendations: savedPrediction.recommendations,
            recommendation: predictionData.recommendation,
            inputs: savedPrediction.inputs,
            explanation: predictionData.explanation,
            createdAt: savedPrediction.createdAt,
        };
    } catch (error) {
        console.error("Create prediction error:", error.message);
        throw error;
    }
};

export const getPredictionHistory = async (userId, options = {}) => {
    try {
        const { limit = 10, skip = 0, sortBy = "createdAt", order = -1, search = "" } = options;
        const queryObj = { userId };

        if (search) {
            queryObj.$or = [
                { disease: { $regex: search, $options: "i" } },
                { prediction: { $regex: search, $options: "i" } },
                { recommendedDoctor: { $regex: search, $options: "i" } },
            ];
        }

        const query = Prediction.find(queryObj)
            .limit(parseInt(limit))
            .skip(parseInt(skip))
            .sort({ [sortBy]: order });

        const predictions = await query.exec();

        return predictions.map((pred) => ({
            id: pred._id,
            disease: pred.disease,
            prediction: pred.prediction,
            confidence: pred.confidence,
            riskLevel: pred.riskLevel,
            recommendedDoctor: pred.recommendedDoctor,
            createdAt: pred.createdAt,
        }));
    } catch (error) {
        console.error("History retrieval error:", error.message);
        throw new Error(`Failed to retrieve prediction history: ${error.message}`);
    }
};

export const getPredictionCount = async (userId) => {
    try {
        return await Prediction.countDocuments({ userId });
    } catch (error) {
        console.error("Count error:", error.message);
        throw new Error(`Failed to get prediction count: ${error.message}`);
    }
};

export const getPredictionById = async (predictionId, userId) => {
    try {
        const prediction = await Prediction.findOne({ _id: predictionId, userId });

        if (!prediction) {
            const error = new Error("Prediction not found");
            error.statusCode = 404;
            throw error;
        }

        return {
            id: prediction._id,
            disease: prediction.disease,
            prediction: prediction.prediction,
            confidence: prediction.confidence,
            riskLevel: prediction.riskLevel,
            recommendedDoctor: prediction.recommendedDoctor,
            recommendations: prediction.recommendations,
            inputs: prediction.inputs,
            createdAt: prediction.createdAt,
        };
    } catch (error) {
        console.error("Get prediction error:", error.message);
        error.statusCode = error.statusCode || 500;
        throw error;
    }
};

export const deletePrediction = async (predictionId, userId) => {
    try {
        const result = await Prediction.deleteOne({ _id: predictionId, userId });

        if (result.deletedCount === 0) {
            const error = new Error("Prediction not found or unauthorized");
            error.statusCode = 404;
            throw error;
        }

        return true;
    } catch (error) {
        console.error("Delete prediction error:", error.message);
        error.statusCode = error.statusCode || 500;
        throw error;
    }
};

/**
 * Get statistics for user's predictions
 * @param {String} userId - The user ID
 * @returns {Promise<Object>} Statistics object
 */
export const getPredictionStats = async (userId) => {
    try {
        const totalPredictions = await Prediction.countDocuments({ userId });

        if (totalPredictions === 0) {
            return {
                totalPredictions: 0,
                highRiskCases: 0,
                reportsGenerated: 0,
                diseaseBreakdown: {},
                averageRiskScore: 0,
            };
        }

        // High Risk is determined by the same riskUtils mapping used on creation.
        // riskLevel values are "High Risk" / "Medium Risk" / "Low Risk".
        const highRiskCases = await Prediction.countDocuments({
            userId,
            riskLevel: "High Risk",
        });

        const diseaseDocs = await Prediction.find({ userId }).select(
            "disease riskScore"
        );

        // Calculate disease breakdown + averageRiskScore
        const diseaseBreakdown = {};
        let totalRiskScore = 0;
        diseaseDocs.forEach((pred) => {
            diseaseBreakdown[pred.disease] =
                (diseaseBreakdown[pred.disease] || 0) + 1;
            totalRiskScore += pred.riskScore ?? 0;
        });

        // Reports Generated: currently this project does not store a dedicated report document.
        // To keep dashboard/history consistent from the DB, we define it as:
        // predictions that have at least one recommendation (created during prediction) => treated as “report generated”.
        // If later you persist reports in Report collection, we can switch to counting Report docs.
        const reportsGenerated = await Prediction.countDocuments({
            userId,
            recommendations: { $exists: true, $ne: [] },
        });

        return {
            totalPredictions,
            highRiskCases,
            reportsGenerated,
            diseaseBreakdown,
            averageRiskScore: (totalRiskScore / totalPredictions).toFixed(2),
        };
    } catch (error) {
        console.error("Stats error:", error.message);
        throw new Error(`Failed to get prediction statistics: ${error.message}`);
    }
};
