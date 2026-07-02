import React from "react";

const RiskCard = ({ disease, riskScore }) => {
    const score = Number(riskScore) || 0;
    const getRiskLevel = () => {
        if (score >= 70)
            return { level: "High Risk", color: "#dc2626" };

        if (score >= 40)
            return { level: "Medium Risk", color: "#f59e0b" };

        return { level: "Low Risk", color: "#16a34a" };
    };

    const risk = getRiskLevel();

    return (
        <div className="risk-card">
            <h2>{disease}</h2>

            <div className="risk-circle">
                <span>{riskScore}%</span>
            </div>

            <h3 style={{ color: risk.color }}>
                {risk.level}
            </h3>

            <div className="progress-container">
                <div
                    className="progress-bar"
                    style={{
                        width: `${riskScore}%`,
                        background: risk.color,
                    }}
                ></div>
            </div>

            <style>{`
        .risk-card {
          background: white;
          padding: 25px;
          border-radius: 15px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          text-align: center;
          max-width: 400px;
          margin: 20px auto;
        }

        .risk-circle {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: #eff6ff;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 20px auto;
          font-size: 28px;
          font-weight: bold;
          color: #2563eb;
        }

        .progress-container {
          width: 100%;
          height: 12px;
          background: #e5e7eb;
          border-radius: 10px;
          overflow: hidden;
          margin-top: 15px;
        }

        .progress-bar {
          height: 100%;
          transition: width 0.5s ease;
        }
      `}</style>
        </div>
    );
};

export default RiskCard;