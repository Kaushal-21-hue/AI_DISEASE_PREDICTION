import React, { useEffect, useMemo, useState } from "react";
import api from "../services/api";

const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
];

const mapSpecialtyFromDisease = (disease) => {
    const d = String(disease || "").toLowerCase();
    if (d.includes("diab")) return "Endocrinologist";
    if (d.includes("cancer")) return "Oncologist";
    if (d.includes("heart")) return "Cardiologist";
    return "General Physician";
};

const modalStyles = {
    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: 14,
    },
    modal: {
        width: "100%",
        maxWidth: 820,
        background: "white",
        borderRadius: 16,
        boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
        overflow: "hidden",
    },
    header: {
        padding: 16,
        background: "linear-gradient(90deg, #2563eb, #1d4ed8)",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
    },
    closeBtn: {
        border: "none",
        background: "rgba(255,255,255,0.2)",
        color: "white",
        padding: "6px 12px",
        borderRadius: 999,
        cursor: "pointer",
        fontWeight: 700,
    },
    body: {
        padding: 16,
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: 12,
    },
    field: {
        display: "flex",
        flexDirection: "column",
        gap: 6,
    },
    label: {
        fontWeight: 700,
        fontSize: 13,
        color: "#111827",
    },
    input: {
        padding: 10,
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        outline: "none",
    },
    textarea: {
        padding: 10,
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        outline: "none",
        minHeight: 96,
        resize: "vertical",
    },
    footer: {
        padding: 16,
        borderTop: "1px solid #e5e7eb",
        display: "flex",
        justifyContent: "space-between",
        gap: 10,
        flexWrap: "wrap",
    },
    primaryBtn: {
        border: "none",
        background: "#2563eb",
        color: "white",
        padding: "10px 16px",
        borderRadius: 12,
        cursor: "pointer",
        fontWeight: 800,
        minWidth: 180,
    },
    secondaryBtn: {
        border: "1px solid #e5e7eb",
        background: "white",
        color: "#111827",
        padding: "10px 16px",
        borderRadius: 12,
        cursor: "pointer",
        fontWeight: 800,
        minWidth: 140,
    },
};

const AppointmentBookingModal = ({ open, onClose, predictionResult }) => {
    const disease = predictionResult?.disease || "";
    const recommendedSpecialty = mapSpecialtyFromDisease(disease);

    const minDate = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d.toISOString().slice(0, 10);
    }, []);

    const [doctorsLoading, setDoctorsLoading] = useState(false);
    const [doctors, setDoctors] = useState([]);

    const [form, setForm] = useState({
        patientName: "",
        email: "",
        phone: "",
        age: "",
        gender: "",
        disease: disease,
        doctorSpecialty: recommendedSpecialty,
        doctorId: "",
        doctorName: "",
        appointmentDate: "",
        timeSlot: timeSlots[0],
        notes: "",
    });

    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!open) return;

        setForm((prev) => ({
            ...prev,
            disease,
            doctorSpecialty: recommendedSpecialty,
            // keep doctor selection if already chosen and still matches; otherwise reset
            doctorId: "",
            doctorName: "",
        }));
    }, [open, disease, recommendedSpecialty]);

    useEffect(() => {
        if (!open) return;

        const fetchDoctors = async () => {
            try {
                setDoctorsLoading(true);
                setDoctors([]);

                const res = await api.get(`/doctors?disease=${encodeURIComponent(disease)}`);
                const list = res.data?.doctors || [];

                // If backend has no exact mapping, fallback to all doctors
                setDoctors(list);
            } catch (e) {
                setDoctors([]);
            } finally {
                setDoctorsLoading(false);
            }
        };

        fetchDoctors();
    }, [open, disease]);

    const validate = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^\+?[0-9]{7,15}$/;

        const requiredFields = [
            "patientName",
            "email",
            "phone",
            "age",
            "gender",
            "disease",
            "doctorSpecialty",
            "doctorId",
            "appointmentDate",
            "timeSlot",
            "notes",
        ];

        for (const f of requiredFields) {
            const v = form[f];
            if (v === undefined || v === null || v === "") {
                return `Please fill: ${f}`;
            }
        }

        if (!emailRegex.test(String(form.email))) return "Invalid email format.";
        if (!phoneRegex.test(String(form.phone).replace(/\s+/g, ""))) return "Invalid phone number format.";

        const ageNum = Number(form.age);
        if (!Number.isFinite(ageNum) || ageNum < 0) return "Age must be a valid number.";

        if (form.appointmentDate < minDate) return "Appointment date cannot be in the past.";

        return null;
    };

    const onSubmit = async () => {
        const err = validate();
        if (err) {
            window.alert(err);
            return;
        }

        try {
            setSubmitting(true);

            const payload = {
                patientName: form.patientName,
                email: form.email,
                phone: form.phone,
                age: Number(form.age),
                gender: form.gender,
                disease: form.disease,
                doctorSpecialty: form.doctorSpecialty,
                doctorId: form.doctorId,
                appointmentDate: form.appointmentDate,
                timeSlot: form.timeSlot,
                notes: form.notes,
                // store prediction reference if available
                predictionId: predictionResult?._id || predictionResult?.id,
            };

            await api.post("/appointments/book", payload);

            window.alert("Appointment booked successfully.");
            onClose?.();
            window.location.href = "/my-appointments";


        } catch (e) {
            window.alert(e?.response?.data?.message || e.message || "Booking failed");
        } finally {
            setSubmitting(false);
        }
    };

    if (!open) return null;

    return (
        <div style={modalStyles.overlay} onMouseDown={onClose}>
            <div style={modalStyles.modal} onMouseDown={(e) => e.stopPropagation()}>
                <div style={modalStyles.header}>
                    <div>
                        <div style={{ fontWeight: 900, fontSize: 18 }}>📅 Book Appointment</div>
                        <div style={{ opacity: 0.95, fontSize: 13 }}>
                            Disease: <b>{disease || "-"}</b> • Specialty: <b>{recommendedSpecialty}</b>
                        </div>
                    </div>
                    <button style={modalStyles.closeBtn} onClick={onClose}>
                        Close
                    </button>
                </div>

                <div style={modalStyles.body}>
                    <div style={modalStyles.grid}>
                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Full Name</div>
                            <input
                                style={modalStyles.input}
                                value={form.patientName}
                                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                                placeholder="Enter full name"
                            />
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Email</div>
                            <input
                                style={modalStyles.input}
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                placeholder="Enter email"
                                type="email"
                            />
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Phone Number</div>
                            <input
                                style={modalStyles.input}
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                placeholder="Enter phone number"
                            />
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Age</div>
                            <input
                                style={modalStyles.input}
                                value={form.age}
                                onChange={(e) => setForm({ ...form, age: e.target.value })}
                                placeholder="Enter age"
                                type="number"
                            />
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Gender</div>
                            <select
                                style={modalStyles.input}
                                value={form.gender}
                                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                            >
                                <option value="">Select</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Disease Type</div>
                            <input
                                style={modalStyles.input}
                                value={form.disease}
                                readOnly
                            />
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Recommended Doctor Specialty</div>
                            <input
                                style={modalStyles.input}
                                value={form.doctorSpecialty}
                                readOnly
                            />
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Doctor Selection</div>
                            <select
                                style={modalStyles.input}
                                value={form.doctorId}
                                onChange={(e) => {
                                    const doctor = doctors.find((d) => String(d._id) === String(e.target.value));
                                    setForm({
                                        ...form,
                                        doctorId: e.target.value,
                                        doctorName: doctor?.name || "",
                                    });
                                }}
                                disabled={doctorsLoading}
                            >
                                <option value="">{doctorsLoading ? "Loading doctors..." : "Select doctor"}</option>
                                {doctors.map((d) => (
                                    <option key={d._id} value={d._id}>
                                        {d.name} • {d.specialist}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Appointment Date</div>
                            <input
                                style={modalStyles.input}
                                type="date"
                                min={minDate}
                                value={form.appointmentDate}
                                onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                            />
                        </div>

                        <div style={modalStyles.field}>
                            <div style={modalStyles.label}>Available Time Slot</div>
                            <select
                                style={modalStyles.input}
                                value={form.timeSlot}
                                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                            >
                                {timeSlots.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div style={{ ...modalStyles.field, gridColumn: "1 / -1" }}>
                            <div style={modalStyles.label}>Symptoms / Notes</div>
                            <textarea
                                style={modalStyles.textarea}
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                placeholder="Describe symptoms or add notes"
                            />
                        </div>
                    </div>
                </div>

                <div style={modalStyles.footer}>
                    <button style={modalStyles.secondaryBtn} onClick={onClose} disabled={submitting}>
                        Cancel
                    </button>
                    <button style={modalStyles.primaryBtn} onClick={onSubmit} disabled={submitting}>
                        {submitting ? "Booking..." : "Confirm Booking"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AppointmentBookingModal;

