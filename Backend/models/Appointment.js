import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        // Patient fields
        patientName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        age: { type: Number, required: true, min: 0 },
        gender: { type: String, required: true },

        // Clinical fields
        disease: { type: String, required: true, index: true },
        doctorSpecialty: { type: String, required: true, index: true },

        // Doctor fields
        doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
        doctorName: { type: String, required: true },

        // Optional prediction reference (if available)
        predictionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Prediction",
        },

        // Scheduling fields
        appointmentDate: { type: Date, required: true, index: true },
        timeSlot: { type: String, required: true },

        notes: { type: String, default: "" },

        status: {
            type: String,
            enum: ["Pending", "Confirmed", "Cancelled", "Completed"],
            default: "Pending",
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent double booking of same doctor/time slot
appointmentSchema.index(
    { doctorId: 1, appointmentDate: 1, timeSlot: 1 },
    { unique: true }
);

export default mongoose.model("Appointment", appointmentSchema);

