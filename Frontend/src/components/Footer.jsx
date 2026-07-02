import React from "react";

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                <h3>🏥 AI Disease Prediction System</h3>

                <p>
                    Empowering healthcare with Artificial Intelligence for early disease
                    detection and health recommendations.
                </p>

                <div className="footer-links">
                    <a href="/">Home</a>
                    <a href="/prediction">Prediction</a>
                    <a href="/dashboard">Dashboard</a>
                    <a href="/profile">Profile</a>
                </div>

                <p className="copyright">
                    © {new Date().getFullYear()} AI Disease Prediction System. All Rights
                    Reserved.
                </p>
            </div>

            <style>{`
        .footer {
          background: #1e293b;
          color: white;
          padding: 30px 20px;
          margin-top: 50px;
        }

        .footer-container {
          max-width: 1200px;
          margin: auto;
          text-align: center;
        }

        .footer h3 {
          margin-bottom: 10px;
        }

        .footer p {
          color: #cbd5e1;
          margin: 8px 0;
        }

        .footer-links {
          margin: 20px 0;
          display: flex;
          justify-content: center;
          gap: 20px;
          flex-wrap: wrap;
        }

        .footer-links a {
          color: white;
          text-decoration: none;
          transition: 0.3s;
        }

        .footer-links a:hover {
          color: #60a5fa;
        }

        .copyright {
          margin-top: 20px;
          font-size: 14px;
        }
      `}</style>
        </footer>
    );
};

export default Footer;