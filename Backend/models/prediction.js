import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        disease: {
            type: String,
            required: true,
            index: true,
        },

        prediction: {
            type: String,
            required: true,
        },

        confidence: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },

        riskLevel: {
            type: String,
            required: true,
        },

        inputs: {
            type: Object,
            required: true,
        },

        recommendedDoctor: {
            type: String,
        },

        recommendations: {
            type: [String],
        },
    },
    {
        timestamps: true,
    }
);

// Prevent OverwriteModelError when the model file is imported multiple times
export default mongoose.models.Prediction || mongoose.model("Prediction", predictionSchema);
