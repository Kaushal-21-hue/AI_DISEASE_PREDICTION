import React, { useState } from "react";
import api from "../services/api";

const ReportDownload = ({ predictionId, disease }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleDownload = async () => {
        try {
            setLoading(true);
            setError("");

            console.log("Downloading report for prediction:", predictionId);

            // Request PDF file
            const response = await api.get(`/report/${predictionId}`, {
                responseType: 'blob'  // Binary file
            });

            // Create blob URL
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);

            // Create and trigger download
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `medical-report-${disease}-${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();

            // Cleanup
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);

            console.log("Report downloaded successfully");
        } catch (err) {
            console.error("Download error:", err);
            setError(err.response?.data?.message || "Failed to download report");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ textAlign: 'center', margin: '20px 0' }}>
            <button
                onClick={handleDownload}
                disabled={loading}
                style={{
                    padding: '12px 24px',
                    backgroundColor: loading ? '#9ca3af' : '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '16px',
                    fontWeight: '600',
                    transition: 'background-color 0.3s',
                    hover: {
                        backgroundColor: '#1d4ed8'
                    }
                }}
                onMouseEnter={(e) => {
                    if (!loading) e.target.style.backgroundColor = '#1d4ed8';
                }}
                onMouseLeave={(e) => {
                    if (!loading) e.target.style.backgroundColor = '#2563eb';
                }}
            >
                {loading ? '📥 Downloading...' : '📥 Download Medical Report'}
            </button>
            {error && (
                <p style={{
                    color: '#dc2626',
                    marginTop: '10px',
                    fontSize: '14px',
                    fontWeight: '500'
                }}>
                    {error}
                </p>
            )}
        </div>
    );
};

export default ReportDownload;
