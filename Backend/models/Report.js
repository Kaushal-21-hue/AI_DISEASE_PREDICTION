import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Basic fields; frontend may send more.
        title: {
            type: String,
        },
        disease: {
            type: String,
        },
        notes: {
            type: String,
        },
        // Optional file path/url if used.
        fileUrl: {
            type: String,
        },
    },
    { timestamps: true }
);

export default mongoose.model(
    "Report",
    reportSchema
);

