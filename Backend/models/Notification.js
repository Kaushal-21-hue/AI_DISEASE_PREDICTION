import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: { type: String, required: true },
        message: { type: String, required: true },
        category: {
            type: String,
            enum: ["Health", "Appointment", "Medicine", "Lab Reports", "Vaccination", "Emergency", "AI", "Community", "System"],
            default: "System",
        },
        priority: {
            type: String,
            enum: ["Low", "Medium", "High"],
            default: "Medium",
        },
        read: { type: Boolean, default: false },
        archived: { type: Boolean, default: false },
        actionUrl: { type: String, default: "" },
    },
    { timestamps: true }
);

export default mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
