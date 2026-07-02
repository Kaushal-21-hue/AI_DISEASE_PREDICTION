import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./Config/db.js";

import authRoutes from "./routes/authRoutes.js";
import predictionRouter from "./routes/predictionRouter.js";
import historyRouter from "./routes/historyRouter.js";
import doctorRouter from "./routes/doctorRouter.js";
import reportRouter from "./routes/reportRouter.js";
import chatRouter from "./routes/chatRouter.js";
import appointmentRouter from "./routes/appointmentRouter.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";



dotenv.config();

const app = express();


// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.json({ status: "ok" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/predict", predictionRouter);
app.use("/api/history", historyRouter);
app.use("/api/doctors", doctorRouter);
app.use("/api/report", reportRouter);
app.use("/api/chat", chatRouter);
app.use("/api/appointments", appointmentRouter);
app.use("/api/settings", settingsRoutes);
app.use("/api/notifications", notificationRoutes);

// Chatbot safety disclaimer should never bypass auth


// Error handler


app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.statusCode || 500).json({
        message: err?.message || "Server Error",
    });
});

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(() => {
        // connectDB already exits on failure
    });

