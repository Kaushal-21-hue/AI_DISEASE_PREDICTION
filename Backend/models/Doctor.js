import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
    {
        disease: {
            type: String,
            index: true,
        },
        name: {
            type: String,
        },
        specialist: {
            type: String,
        },
        advice: {
            type: String,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model(
    "Doctor",
    doctorSchema
);

