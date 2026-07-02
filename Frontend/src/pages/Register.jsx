import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register as registerApi } from "../services/authService";
import "./login.css";

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState({ type: "", text: "" });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const validate = () => {
        const nextErrors = {};
        if (!formData.name.trim()) nextErrors.name = "Full name is required.";
        if (!formData.email.trim()) nextErrors.email = "Email is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) nextErrors.email = "Enter a valid email.";
        if (formData.password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
        if (!/[A-Z]/.test(formData.password) || !/[a-z]/.test(formData.password) || !/\d/.test(formData.password)) {
            nextErrors.password = "Include uppercase, lowercase, and a number.";
        }
        if (formData.password !== formData.confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            const res = await registerApi(formData);
            setMessage({ type: "success", text: res.data.message || "Registration successful." });
            setTimeout(() => navigate("/login"), 1000);
        } catch (err) {
            setMessage({ type: "error", text: err?.response?.data?.message || "Registration failed." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-badge">Create Account</div>
                <h2>Join AI Disease Predictor</h2>
                <p className="auth-subtitle">Create your account to start using the platform.</p>

                {message.text ? <div className={`alert ${message.type}`}>{message.text}</div> : null}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="field-group">
                        <label htmlFor="name">Full Name</label>
                        <input id="name" type="text" name="name" value={formData.name} placeholder="John Doe" onChange={handleChange} />
                        {errors.name ? <span className="error-text">{errors.name}</span> : null}
                    </div>

                    <div className="field-group">
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" name="email" value={formData.email} placeholder="you@example.com" onChange={handleChange} />
                        {errors.email ? <span className="error-text">{errors.email}</span> : null}
                    </div>

                    <div className="field-group">
                        <label htmlFor="password">Password</label>
                        <div className="password-field">
                            <input id="password" type={showPassword ? "text" : "password"} name="password" value={formData.password} placeholder="Create a strong password" onChange={handleChange} />
                            <button type="button" className="toggle-btn" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button>
                        </div>
                        {errors.password ? <span className="error-text">{errors.password}</span> : null}
                    </div>

                    <div className="field-group">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input id="confirmPassword" type={showPassword ? "text" : "password"} name="confirmPassword" value={formData.confirmPassword} placeholder="Re-enter password" onChange={handleChange} />
                        {errors.confirmPassword ? <span className="error-text">{errors.confirmPassword}</span> : null}
                    </div>

                    <button type="submit" className="submit-btn" disabled={loading}>{loading ? "Creating account..." : "Create Account"}</button>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;