import { useEffect, useState } from "react";

import api from "../services/api";

const History = () => {
    const [history, setHistory] = useState([]);
    const [downloading, setDownloading] = useState({});

    const fetchHistory = async () => {
        try {
            // Use a large limit to ensure History records represent the same “total predictions” basis.
            const res = await api.get("/history", { params: { limit: 100000, skip: 0 } });
            setHistory(res.data);
            console.log("History Count:", res.data?.length ?? 0);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const downloadReport = async (predictionId, disease) => {
        try {
            setDownloading({ ...downloading, [predictionId]: true });

            const response = await api.get(`/report/${predictionId}`, {
                responseType: 'blob'
            });

            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `medical-report-${disease}-${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Failed to download report:', error);
            alert('Could not download report. Please try again.');
        } finally {
            setDownloading({ ...downloading, [predictionId]: false });
        }
    };

    return (
        <div style={{ padding: "30px" }}>
            <h2>Prediction History</h2>

            <table border="1" width="100%" style={{ borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f3f4f6' }}>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Disease</th>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Prediction</th>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Confidence</th>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Risk Level</th>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Report</th>
                    </tr>
                </thead>

                <tbody>
                    {history.map((item) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                            <td style={{ padding: '12px' }}>{item.disease}</td>
                            <td style={{ padding: '12px' }}>{item.prediction}</td>
                            <td style={{ padding: '12px' }}>{item.confidence}%</td>
                            <td style={{ padding: '12px' }}>
                                <span style={{
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    backgroundColor:
                                        item.riskLevel === 'High Risk' ? '#fee2e2' :
                                            item.riskLevel === 'Medium Risk' ? '#fef3c7' :
                                                '#dcfce7',
                                    color:
                                        item.riskLevel === 'High Risk' ? '#dc2626' :
                                            item.riskLevel === 'Medium Risk' ? '#d97706' :
                                                '#16a34a',
                                    fontWeight: '600',
                                    fontSize: '14px'
                                }}>
                                    {item.riskLevel}
                                </span>
                            </td>
                            <td style={{ padding: '12px' }}>
                                {new Date(item.createdAt).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                <button
                                    onClick={() => downloadReport(item.id, item.disease)}
                                    disabled={downloading[item.id]}
                                    style={{
                                        padding: '8px 16px',
                                        backgroundColor: downloading[item.id] ? '#d1d5db' : '#2563eb',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: downloading[item.id] ? 'not-allowed' : 'pointer',
                                        fontSize: '14px',
                                        fontWeight: '600',
                                        transition: 'background-color 0.3s'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!downloading[item.id]) {
                                            e.target.style.backgroundColor = '#1d4ed8';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!downloading[item.id]) {
                                            e.target.style.backgroundColor = '#2563eb';
                                        }
                                    }}
                                >
                                    {downloading[item.id] ? '⏳ Downloading...' : '📥 Download'}
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {history.length === 0 && (
                <p style={{ textAlign: 'center', color: '#6b7280', marginTop: '20px' }}>
                    No predictions yet. Start by making a prediction!
                </p>
            )}

            <style>{`
                table {
                    margin-top: 20px;
                }
                th, td {
                    border: 1px solid #e5e7eb;
                }
            `}</style>
        </div>
    );
};

export default History;