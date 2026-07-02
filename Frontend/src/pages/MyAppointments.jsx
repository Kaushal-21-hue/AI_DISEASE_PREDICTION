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

const MyAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [rescheduleId, setRescheduleId] = useState(null);
    const [newDate, setNewDate] = useState("");
    const [newTime, setNewTime] = useState(timeSlots[0]);

    const minDate = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d.toISOString().slice(0, 10);
    }, []);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await api.get("/appointments/my-appointments");
            setAppointments(res.data.appointments || []);
        } catch (e) {
            setError(e?.response?.data?.message || e.message || "Failed to load");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onCancel = async (id) => {
        try {
            await api.put(`/appointments/${id}/cancel`);
            await fetchAppointments();
            // Success flow
            window.alert("Appointment cancelled.");
        } catch (e) {
            window.alert(e?.response?.data?.message || e.message || "Cancel failed");
        }
    };

    const onReschedule = async () => {
        if (!rescheduleId || !newDate) {
            window.alert("Please pick a new date.");
            return;
        }

        try {
            await api.put(`/appointments/${rescheduleId}/reschedule`, {
                appointmentDate: newDate,
                timeSlot: newTime,
            });
            setRescheduleId(null);
            setNewDate("");
            setNewTime(timeSlots[0]);
            await fetchAppointments();
            window.alert("Appointment rescheduled.");
        } catch (e) {
            window.alert(
                e?.response?.data?.message || e.message || "Reschedule failed"
            );
        }
    };

    if (loading) {
        return (
            <div style={{ padding: 24 }}>
                <h2>My Appointments</h2>
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div style={{ padding: 24 }}>
            <h2 style={{ marginBottom: 16 }}>My Appointments</h2>

            {error && (
                <div style={{ background: "#fee2e2", padding: 12, borderRadius: 8 }}>
                    {error}
                </div>
            )}

            <div style={{ display: "grid", gap: 14 }}>
                {appointments.length === 0 ? (
                    <div style={{ color: "#6b7280" }}>No appointments yet.</div>
                ) : (
                    appointments.map((a) => (
                        <div
                            key={a._id}
                            style={{
                                border: "1px solid #e5e7eb",
                                borderRadius: 12,
                                padding: 14,
                                display: "flex",
                                gap: 12,
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            <div style={{ minWidth: 220 }}>
                                <div style={{ fontWeight: 700, display: "flex", gap: 8 }}>
                                    <span>🩺</span>
                                    <span>{a.doctorName}</span>
                                </div>
                                <div style={{ color: "#6b7280" }}>{a.doctorSpecialty}</div>
                                <div style={{ marginTop: 6 }}>
                                    <div>
                                        <b>Date:</b> {a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString() : "-"}
                                    </div>
                                    <div>
                                        <b>Time:</b> {a.timeSlot}
                                    </div>
                                </div>
                                <div style={{ marginTop: 8 }}>
                                    <b>Disease:</b> {a.disease}
                                </div>
                            </div>

                            <div style={{ minWidth: 180 }}>
                                <div
                                    style={{
                                        display: "inline-flex",
                                        padding: "6px 10px",
                                        borderRadius: 999,
                                        background:
                                            a.status === "Confirmed"
                                                ? "#dcfce7"
                                                : a.status === "Cancelled"
                                                    ? "#fee2e2"
                                                    : "#dbeafe",
                                        color:
                                            a.status === "Confirmed"
                                                ? "#166534"
                                                : a.status === "Cancelled"
                                                    ? "#991b1b"
                                                    : "#1d4ed8",
                                        fontWeight: 700,
                                    }}
                                >
                                    {a.status}
                                </div>

                                <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                                    {a.status !== "Cancelled" && (
                                        <button
                                            onClick={() => onCancel(a._id)}
                                            style={{
                                                border: "1px solid #ef4444",
                                                background: "#fff",
                                                color: "#ef4444",
                                                padding: "8px 12px",
                                                borderRadius: 10,
                                                cursor: "pointer",
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    )}

                                    <button
                                        onClick={() => setRescheduleId(a._id)}
                                        style={{
                                            border: "1px solid #2563eb",
                                            background: "#fff",
                                            color: "#2563eb",
                                            padding: "8px 12px",
                                            borderRadius: 10,
                                            cursor: "pointer",
                                        }}
                                    >
                                        Reschedule
                                    </button>
                                </div>
                            </div>

                            {rescheduleId === a._id && (
                                <div style={{ width: "100%", marginTop: 10 }}>
                                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                                        <input
                                            type="date"
                                            min={minDate}
                                            value={newDate}
                                            onChange={(e) => setNewDate(e.target.value)}
                                            style={{
                                                padding: 10,
                                                border: "1px solid #e5e7eb",
                                                borderRadius: 10,
                                            }}
                                        />

                                        <select
                                            value={newTime}
                                            onChange={(e) => setNewTime(e.target.value)}
                                            style={{
                                                padding: 10,
                                                border: "1px solid #e5e7eb",
                                                borderRadius: 10,
                                            }}
                                        >
                                            {timeSlots.map((t) => (
                                                <option key={t} value={t}>
                                                    {t}
                                                </option>
                                            ))}
                                        </select>

                                        <button
                                            onClick={onReschedule}
                                            style={{
                                                padding: "10px 14px",
                                                borderRadius: 10,
                                                border: "none",
                                                background: "#2563eb",
                                                color: "white",
                                                cursor: "pointer",
                                                fontWeight: 700,
                                            }}
                                        >
                                            Confirm Reschedule
                                        </button>

                                        <button
                                            onClick={() => setRescheduleId(null)}
                                            style={{
                                                padding: "10px 14px",
                                                borderRadius: 10,
                                                border: "1px solid #e5e7eb",
                                                background: "#fff",
                                                color: "#111827",
                                                cursor: "pointer",
                                                fontWeight: 700,
                                            }}
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MyAppointments;

