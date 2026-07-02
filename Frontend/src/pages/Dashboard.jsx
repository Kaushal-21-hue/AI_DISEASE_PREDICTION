import { useContext, useEffect, useState } from "react";

import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                const res = await api.get("/predict/stats");
                setDashboardData(res.data);
                console.log("Dashboard Count:", res.data);
            } catch (err) {
                console.error("Failed to fetch dashboard stats:", err);
            } finally {
                setLoading(false);
            }
        };

        if (user?._id) {
            fetchStats();
        }
    }, [user?._id]);

    return (
        <div className="dashboard" style={{ padding: 30 }}>
            <h1 style={{ marginBottom: 18 }}>
                Welcome {user?.name}
            </h1>

            <div className="stats" style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <div className="card" style={{ padding: 16, borderRadius: 12, border: "1px solid rgba(15,23,42,.1)", minWidth: 220 }}>
                    <h3>Total Predictions</h3>
                    <p>{loading ? "..." : dashboardData?.totalPredictions ?? 0}</p>
                </div>

                <div className="card" style={{ padding: 16, borderRadius: 12, border: "1px solid rgba(15,23,42,.1)", minWidth: 220 }}>
                    <h3>High Risk Cases</h3>
                    <p>{loading ? "..." : dashboardData?.highRiskCases ?? 0}</p>
                </div>

                <div className="card" style={{ padding: 16, borderRadius: 12, border: "1px solid rgba(15,23,42,.1)", minWidth: 220 }}>
                    <h3>Reports Generated</h3>
                    <p>{loading ? "..." : dashboardData?.reportsGenerated ?? 0}</p>
                </div>
            </div>

            <div style={{ marginTop: 26 }}>
                <h2 style={{ marginBottom: 10 }}>Ask Health Assistant</h2>
                <p style={{ marginTop: 0, color: "#64748b", fontSize: 13 }}>
                    Get simple, personalized explanations of your prediction results.
                </p>

                <div
                    style={{
                        display: "flex",
                        gap: 10,
                        flexWrap: "wrap",
                        marginTop: 12,
                    }}
                >
                    <button className="assistantChip" type="button">What does my prediction mean?</button>
                    <button className="assistantChip" type="button">How can I reduce my risk?</button>
                    <button className="assistantChip" type="button">What foods should I avoid?</button>
                    <button className="assistantChip" type="button">What lifestyle changes should I make?</button>
                    <button className="assistantChip" type="button">When should I consult a doctor?</button>
                </div>

                <div style={{ marginTop: 10, fontSize: 12, color: "#64748b" }}>
                    Use the floating chat button to ask follow-up questions.
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
