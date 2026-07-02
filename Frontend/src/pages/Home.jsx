import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const Home = () => {
    return (
        <div className="home">

            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <h1>AI Disease Prediction Platform</h1>

                    <p>
                        Predict diseases using Artificial Intelligence with high accuracy.
                        Get instant health insights, doctor recommendations, medical reports,
                        and prediction history in one secure platform.
                    </p>

                    <div className="hero-buttons">
                        <Link to="/prediction" className="btn primary">
                            Predict Disease
                        </Link>

                        <Link to="/register" className="btn secondary">
                            Get Started
                        </Link>
                    </div>
                </div>

                <div className="hero-image">
                    <img
                        src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800"
                        alt="Healthcare"
                    />
                </div>
            </section>

            {/* Features */}
            <section className="features">

                <h2>Platform Features</h2>

                <div className="feature-grid">

                    <div className="card">
                        <h3>🧠 AI Prediction</h3>
                        <p>
                            Predict diseases using Machine Learning with confidence scores.
                        </p>
                    </div>

                    <div className="card">
                        <h3>📄 Medical Reports</h3>
                        <p>
                            Download professional PDF reports after every prediction.
                        </p>
                    </div>

                    <div className="card">
                        <h3>👨‍⚕️ Doctor Recommendation</h3>
                        <p>
                            Get specialist doctor recommendations based on prediction results.
                        </p>
                    </div>

                    <div className="card">
                        <h3>📊 Prediction History</h3>
                        <p>
                            View and download all previous prediction reports.
                        </p>
                    </div>

                    <div className="card">
                        <h3>🔒 Secure Authentication</h3>
                        <p>
                            JWT authentication with secure login and password protection.
                        </p>
                    </div>

                    <div className="card">
                        <h3>📈 Risk Analysis</h3>
                        <p>
                            Low, Medium and High risk analysis with confidence percentage.
                        </p>
                    </div>

                </div>
            </section>

            {/* Workflow */}

            <section className="workflow">

                <h2>How It Works</h2>

                <div className="steps">

                    <div className="step">
                        <span>1</span>
                        <h4>Create Account</h4>
                        <p>Register and login securely.</p>
                    </div>

                    <div className="step">
                        <span>2</span>
                        <h4>Enter Health Data</h4>
                        <p>Provide symptoms and medical values.</p>
                    </div>

                    <div className="step">
                        <span>3</span>
                        <h4>AI Prediction</h4>
                        <p>ML model predicts disease with confidence.</p>
                    </div>

                    <div className="step">
                        <span>4</span>
                        <h4>Download Report</h4>
                        <p>Receive PDF report and doctor recommendation.</p>
                    </div>

                </div>

            </section>

            {/* CTA */}

            <section className="cta">

                <h2>Start Your Health Assessment Today</h2>

                <p>
                    Experience fast, secure and intelligent disease prediction powered by
                    Artificial Intelligence.
                </p>

                <Link to="/prediction" className="btn primary">
                    Start Prediction
                </Link>

            </section>

        </div>
    );
};

export default Home;