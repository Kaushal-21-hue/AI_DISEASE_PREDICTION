import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { login as loginApi } from "../services/authService";
import "./login.css";

const Login = () => {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState({ type: "", text: "" });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const validate = () => {
        const nextErrors = {};
        if (!formData.email.trim()) nextErrors.email = "Email is required.";
        if (!formData.password) nextErrors.password = "Password is required.";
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
            const res = await loginApi(formData);
            login(res.data.user, res.data.token);
            setMessage({ type: "success", text: res.data.message || "Login successful." });
            navigate("/dashboard");
        } catch (err) {
            setMessage({ type: "error", text: err?.response?.data?.message || "Invalid credentials." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-badge">Secure Access</div>
                <h2>Welcome Back</h2>
                <p className="auth-subtitle">Sign in to continue to your dashboard.</p>

                {message.text ? <div className={`alert ${message.type}`}>{message.text}</div> : null}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="field-group">
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" name="email" value={formData.email} placeholder="you@example.com" onChange={handleChange} />
                        {errors.email ? <span className="error-text">{errors.email}</span> : null}
                    </div>

                    <div className="field-group">
                        <label htmlFor="password">Password</label>
                        <div className="password-field">
                            <input id="password" type={showPassword ? "text" : "password"} name="password" value={formData.password} placeholder="Enter your password" onChange={handleChange} />
                            <button type="button" className="toggle-btn" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button>
                        </div>
                        {errors.password ? <span className="error-text">{errors.password}</span> : null}
                    </div>

                    <div className="auth-meta-row">
                        <label className="checkbox-row"><input type="checkbox" /> Remember me</label>
                        <a href="#">Forgot password?</a>
                    </div>

                    <button type="submit" className="submit-btn" disabled={loading}>{loading ? "Signing in..." : "Login"}</button>
                </form>

                <p className="auth-switch">
                    Don’t have an account? <Link to="/register">Create one</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;