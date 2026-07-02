import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9]{7,15}$/;

const isPastDate = (dateValue) => {
    // Treat appointmentDate as local date; compare against today start
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d.getTime() < today.getTime();
};

// For uniqueness: normalize appointmentDate to day boundary
const normalizeDateOnly = (dateValue) => {
    const d = new Date(dateValue);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const bookAppointment = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const {
            patientName,
            email,
            phone,
            age,
            gender,
            disease,
            doctorSpecialty,
            doctorId,
            appointmentDate,
            timeSlot,
            notes,
            predictionId,
        } = req.body;

        const required = [
            patientName,
            email,
            phone,
            age,
            gender,
            disease,
            doctorSpecialty,
            doctorId,
            appointmentDate,
            timeSlot,
        ];

        if (required.some((v) => v === undefined || v === null || v === "")) {
            return res.status(400).json({ message: "All required fields must be provided." });
        }

        if (!EMAIL_REGEX.test(String(email))) {
            return res.status(400).json({ message: "Invalid email format." });
        }

        if (!PHONE_REGEX.test(String(phone).replace(/\s+/g, ""))) {
            return res.status(400).json({ message: "Invalid phone number format." });
        }

        if (Number(age) < 0) {
            return res.status(400).json({ message: "Age must be a valid number." });
        }

        if (isPastDate(appointmentDate)) {
            return res.status(400).json({ message: "Appointment date cannot be in the past." });
        }

        const doc = await Doctor.findById(doctorId);
        if (!doc) {
            return res.status(404).json({ message: "Selected doctor not found." });
        }

        // Optional: ensure doctor matches specialty/disease expectation
        if (doc.specialist && doc.specialist !== doctorSpecialty) {
            return res.status(400).json({ message: "Doctor specialty does not match selected doctor." });
        }

        const normalizedDate = normalizeDateOnly(appointmentDate);

        const payload = {
            userId,
            patientName: String(patientName),
            email: String(email),
            phone: String(phone),
            age: Number(age),
            gender: String(gender),
            disease: String(disease),
            doctorSpecialty: String(doctorSpecialty),
            doctorId,
            doctorName: doc.name,
            appointmentDate: normalizedDate,
            timeSlot: String(timeSlot),
            notes: notes ? String(notes) : "",
            predictionId: predictionId || undefined,
            status: "Pending",
        };

        const appointment = await Appointment.create(payload);

        return res.status(201).json({
            message: "Appointment booked successfully.",
            appointment,
        });
    } catch (err) {
        // Unique index violation => double booking
        if (err?.code === 11000) {
            return res.status(409).json({
                message: "This doctor is already booked for the selected date/time.",
            });
        }

        return res.status(500).json({ message: err.message || "Server error" });
    }
};


export const getMyAppointments = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const appointments = await Appointment.find({ userId })
            .sort({ appointmentDate: 1, createdAt: -1 })
            .lean();

        return res.json({ appointments });
    } catch (err) {
        return res.status(500).json({ message: err.message || "Server error" });
    }
};

export const getAppointmentById = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;

        const appointment = await Appointment.findOne({ _id: id, userId }).lean();
        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found." });
        }

        return res.json({ appointment });
    } catch (err) {
        return res.status(500).json({ message: err.message || "Server error" });
    }
};

export const cancelAppointment = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;

        const appointment = await Appointment.findOne({ _id: id, userId });
        if (!appointment) return res.status(404).json({ message: "Appointment not found." });

        if (appointment.status === "Cancelled") {
            return res.status(400).json({ message: "Appointment already cancelled." });
        }

        appointment.status = "Cancelled";
        await appointment.save();

        return res.json({ message: "Appointment cancelled.", appointment });
    } catch (err) {
        return res.status(500).json({ message: err.message || "Server error" });
    }
};

export const rescheduleAppointment = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const { id } = req.params;
        const { appointmentDate, timeSlot } = req.body;

        if (!appointmentDate || !timeSlot) {
            return res.status(400).json({ message: "appointmentDate and timeSlot are required." });
        }

        if (isPastDate(appointmentDate)) {
            return res.status(400).json({ message: "Appointment date cannot be in the past." });
        }

        const appointment = await Appointment.findOne({ _id: id, userId });
        if (!appointment) return res.status(404).json({ message: "Appointment not found." });

        const normalizedDate = normalizeDateOnly(appointmentDate);

        appointment.appointmentDate = normalizedDate;
        appointment.timeSlot = String(timeSlot);

        // Keep status as Pending or Confirmed depending on your workflow.
        if (appointment.status !== "Cancelled") appointment.status = "Pending";

        await appointment.save();

        return res.json({ message: "Appointment rescheduled.", appointment });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                message: "This doctor is already booked for the selected date/time.",
            });
        }

        return res.status(500).json({ message: err.message || "Server error" });
    }
};

