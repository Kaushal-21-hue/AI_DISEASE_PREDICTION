import React from "react";

const RecommendationCard = ({
    disease,
    recommendations = [],
}) => {
    return (
        <div className="recommendation-card">
            <h2>💡 Health Recommendations</h2>

            <h3>{disease}</h3>

            {recommendations.length > 0 ? (
                <ul>
                    {recommendations.map((item, index) => (
                        <li key={index}>
                            ✅ {item}
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No recommendations available.</p>
            )}

            <style>{`
        .recommendation-card {
          background: white;
          padding: 25px;
          border-radius: 15px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          max-width: 600px;
          margin: 20px auto;
        }

        .recommendation-card h2 {
          color: #2563eb;
          margin-bottom: 15px;
        }

        .recommendation-card h3 {
          color: #1e293b;
          margin-bottom: 15px;
        }

        .recommendation-card ul {
          list-style: none;
          padding: 0;
        }

        .recommendation-card li {
          background: #f8fafc;
          margin-bottom: 10px;
          padding: 12px;
          border-radius: 8px;
          border-left: 4px solid #16a34a;
        }

        .recommendation-card p {
          color: #64748b;
        }
      `}</style>
        </div>
    );
};

export default RecommendationCard;