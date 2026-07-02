import React, { useEffect, useState } from "react";

import SymptomForm from "../components/SymptomFrom";
import RiskCard from "../components/RiskCard";
import RecommendationCard from "../components/RecommendationCard";
import DoctorSuggestion from "../components/DoctorSuggestion";
import ReportDownload from "../components/ReportDownload";
import AppointmentBookingModal from "../components/AppointmentBookingModal";

const Prediction = () => {
    const [result, setResult] = useState(null);
    const [bookingOpen, setBookingOpen] = useState(false);

    useEffect(() => {
        const handler = () => setBookingOpen(true);
        window.addEventListener("open-book-appointment", handler);
        return () => window.removeEventListener("open-book-appointment", handler);
    }, []);

    return (
        <div style={{ padding: "30px" }}>
            <SymptomForm onResult={setResult} />

            {result && (
                <>
                    <RiskCard
                        disease={result.disease}
                        riskScore={result.confidence ?? result.riskScore ?? result.risk_score ?? 0}
                    />

                    {/* Download Report Button */}
                    <ReportDownload predictionId={result.id} disease={result.disease} />

                    <RecommendationCard
                        disease={result.disease}
                        recommendations={result.recommendations}
                    />

                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "stretch" }}>
                        <div style={{ flex: "1 1 320px" }}>
                            <DoctorSuggestion disease={result.disease} />
                        </div>

                        <div style={{ flex: "0 0 320px", display: "flex" }}>
                            <div
                                style={{
                                    width: "100%",
                                    background: "white",
                                    borderRadius: 15,
                                    padding: 20,
                                    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    gap: 10,
                                }}
                            >
                                <h2 style={{ margin: 0, color: "#2563eb" }}>Book Appointment</h2>
                                <p style={{ margin: 0, color: "#6b7280", lineHeight: 1.5 }}>
                                    Schedule a{" "}
                                    <b>
                                        {String(result.disease).toLowerCase().includes("heart")
                                            ? "Cardiologist"
                                            : String(result.disease).toLowerCase().includes("cancer")
                                                ? "Oncologist"
                                                : String(result.disease).toLowerCase().includes("diab")
                                                    ? "Endocrinologist"
                                                    : "General Physician"}
                                    </b>{" "}
                                    consultation.
                                </p>
                                <button
                                    onClick={() => setBookingOpen(true)}
                                    style={{
                                        padding: "12px 16px",
                                        border: "none",
                                        borderRadius: 12,
                                        background: "#2563eb",
                                        color: "white",
                                        cursor: "pointer",
                                        fontWeight: 800,
                                    }}
                                >
                                    Book Appointment
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            <AppointmentBookingModal
                open={bookingOpen}
                onClose={() => setBookingOpen(false)}
                predictionResult={result}
            />
        </div>
    );
};

export default Prediction;

