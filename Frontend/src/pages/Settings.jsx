import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FaCog, FaShieldAlt, FaPalette, FaUniversalAccess, FaStethoscope, FaHeartbeat, FaMobileAlt, FaBell, FaDownload, FaTrashAlt } from "react-icons/fa";
import SettingCard from "../components/SettingCard";
import ToggleSwitch from "../components/ToggleSwitch";
import ProfileUploader from "../components/ProfileUploader";
import { settingsService } from "../services/settingsService";
import { useTheme } from "../context/ThemeContext";
import "./Settings.css";

const Settings = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [profile, setProfile] = useState({
        fullName: "",
        email: "",
        phone: "",
        dob: "",
        gender: "Prefer not to say",
        photo: "",
    });
    const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [settings, setSettings] = useState({
        language: "English",
        theme: { mode: "system", accent: "blue" },
        accessibility: {},
        privacy: {},
        aiPreferences: {},
        emergency: {},
        general: {},
        notifications: {},
    });
    const { theme, setTheme } = useTheme();

    useEffect(() => {
        const loadSettings = async () => {
            try {
                setLoading(true);
                const response = await settingsService.getProfileSettings();
                const saved = response.data.settings || {};
                setSettings(saved);
                setProfile({
                    fullName: saved.profile?.fullName || "",
                    email: saved.profile?.email || "",
                    phone: saved.profile?.phone || "",
                    dob: saved.profile?.dob || "",
                    gender: saved.profile?.gender || "Prefer not to say",
                    photo: saved.profile?.photo || "",
                });
            } catch (error) {
                setMessage({ type: "error", text: "Unable to load settings." });
            } finally {
                setLoading(false);
            }
        };

        loadSettings();
    }, []);


    const handleToggle = (section, key, value) => {
        setSettings((prev) => {
            if (!section) {
                return { ...prev, [key]: value };
            }
            return { ...prev, [section]: { ...prev[section], [key]: value } };
        });
    };

    const validateProfile = () => {
        if (!profile.fullName?.trim()) {
            setMessage({ type: "error", text: "Full name is required." });
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
            setMessage({ type: "error", text: "Please enter a valid email address." });
            return false;
        }
        if (!/^\d{10}$/.test(profile.phone.replace(/\D/g, ""))) {
            setMessage({ type: "error", text: "Phone number must be 10 digits." });
            return false;
        }
        return true;
    };

    const handleSaveProfile = async () => {
        if (!validateProfile()) return;
        try {
            setSaving(true);
            const response = await settingsService.updateProfileSettings({ profile });
            setMessage({ type: "success", text: response.data.message || "Profile saved." });
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.message || "Failed to save profile." });
        } finally {
            setSaving(false);
        }
    };

    const handleSaveGeneral = async () => {
        try {
            setSaving(true);
            const response = await settingsService.updateProfileSettings(settings);
            setMessage({ type: "success", text: response.data.message || "Preferences updated." });
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.message || "Failed to update preferences." });
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async () => {
        if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
            setMessage({ type: "error", text: "All password fields are required." });
            return;
        }
        if (passwords.newPassword !== passwords.confirmPassword) {
            setMessage({ type: "error", text: "New passwords do not match." });
            return;
        }
        try {
            setSaving(true);
            const response = await settingsService.updatePassword(passwords);
            setMessage({ type: "success", text: response.data.message || "Password updated." });
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.message || "Failed to update password." });
        } finally {
            setSaving(false);
        }
    };

    const handleEmailChange = async () => {
        try {
            setSaving(true);
            const response = await settingsService.updateEmail({ email: profile.email });
            setMessage({ type: "success", text: response.data.message || "Email updated." });
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.message || "Failed to update email." });
        } finally {
            setSaving(false);
        }
    };

    const handleLogoutAllDevices = async () => {
        try {
            const response = await settingsService.logoutAllDevices();
            setMessage({ type: "success", text: response.data.message || "Logged out from all devices." });
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.message || "Unable to log out from all devices." });
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm("This will permanently delete your account. Continue?")) return;
        try {
            const response = await settingsService.deleteAccount();
            setMessage({ type: "success", text: response.data.message || "Account deleted." });
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.message || "Unable to delete account." });
        }
    };

    const handleDownloadHealthData = async () => {
        try {
            const response = await settingsService.downloadHealthData();
            setMessage({ type: "success", text: response.data.message || "Export prepared." });
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.message || "Unable to download data." });
        }
    };

    const handleDeleteMedicalHistory = async () => {
        if (!window.confirm("This will clear your medical history details. Continue?")) return;
        try {
            const response = await settingsService.deleteMedicalHistory();
            setMessage({ type: "success", text: response.data.message || "Medical history cleared." });
        } catch (error) {
            setMessage({ type: "error", text: error.response?.data?.message || "Unable to clear medical history." });
        }
    };

    const handleClearCache = () => {
        setMessage({ type: "success", text: "Cache cleared successfully." });
    };

    const statCards = useMemo(() => [
        { label: "Health Alerts", value: "3" },
        { label: "Notifications", value: "12" },
        { label: "Theme", value: theme },
    ], [theme]);

    if (loading) {
        return <div className="settings-loading"><div className="spinner" /></div>;
    }

    return (
        <div className="settings-page">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="settings-shell">
                <div className="settings-header">
                    <div>
                        <p className="eyebrow">Personalization Center</p>
                        <h2>Settings & Preferences</h2>
                        <p>Control your profile, privacy, notifications, and AI experience safely.</p>
                    </div>
                    <button className="btn-primary" onClick={handleSaveGeneral}>Save All</button>
                </div>

                {message.text ? <div className={`alert ${message.type}`}>{message.text}</div> : null}

                <div className="stats-grid">
                    {statCards.map((item) => (
                        <div key={item.label} className="stat-card">
                            <p>{item.label}</p>
                            <strong>{item.value}</strong>
                        </div>
                    ))}
                </div>

                <div className="settings-grid">
                    <SettingCard title="Profile Settings" description="Manage your personal details and avatar" icon={<FaCog />}>
                        <div className="field-grid">
                            <div className="field-group">
                                <label>Full Name</label>
                                <input value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label>Email</label>
                                <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label>Phone</label>
                                <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label>Date of Birth</label>
                                <input type="date" value={profile.dob} onChange={(e) => setProfile({ ...profile, dob: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label>Gender</label>
                                <select value={profile.gender} onChange={(e) => setProfile({ ...profile, gender: e.target.value })}>
                                    <option>Prefer not to say</option>
                                    <option>Female</option>
                                    <option>Male</option>
                                    <option>Other</option>
                                </select>
                            </div>
                            <div className="field-group uploader-group">
                                <label>Profile Picture</label>
                                <ProfileUploader value={profile.photo} onChange={(value) => setProfile({ ...profile, photo: value })} />
                            </div>
                        </div>
                        <div className="card-actions">
                            <button className="btn-primary" onClick={handleSaveProfile} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
                            <button className="btn-secondary" onClick={() => setProfile({ ...profile, fullName: "", email: "", phone: "", dob: "", gender: "Prefer not to say", photo: "" })}>Cancel</button>
                        </div>
                    </SettingCard>

                    <SettingCard title="Account Settings" description="Secure your account and manage access" icon={<FaShieldAlt />}>
                        <div className="field-grid">
                            <div className="field-group">
                                <label>Current Password</label>
                                <input type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label>New Password</label>
                                <input type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label>Confirm Password</label>
                                <input type="password" value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
                            </div>
                        </div>
                        <div className="card-actions">
                            <button className="btn-primary" onClick={handlePasswordChange} disabled={saving}>Update Password</button>
                            <button className="btn-secondary" onClick={() => setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" })}>Clear</button>
                        </div>
                        <div className="card-actions secondary-actions">
                            <button className="btn-secondary" onClick={handleEmailChange}>Update Email</button>
                            <button className="btn-secondary" onClick={handleLogoutAllDevices}>Logout All Devices</button>
                            <button className="btn-danger" onClick={handleDeleteAccount}>Delete Account</button>
                        </div>
                    </SettingCard>

                    <SettingCard title="Language Settings" description="Set your preferred language" icon={<FaUniversalAccess />}>
                        <select value={settings.language || "English"} onChange={(e) => handleToggle("", "language", e.target.value)}>
                            <option>English</option>
                            <option>Hindi</option>
                            <option>Bengali</option>
                            <option>Tamil</option>
                            <option>Telugu</option>
                            <option>Marathi</option>
                            <option>Gujarati</option>
                            <option>Punjabi</option>
                            <option>Kannada</option>
                            <option>Malayalam</option>
                            <option>Urdu</option>
                        </select>
                    </SettingCard>

                    <SettingCard title="Theme Settings" description="Choose your experience theme" icon={<FaPalette />}>
                        <div className="theme-row">
                            {['light', 'dark', 'system'].map((option) => (
                                <button key={option} className={`theme-pill ${theme === option ? "active" : ""}`} onClick={() => { setTheme(option); handleToggle("theme", "mode", option); }}>
                                    {option}
                                </button>
                            ))}
                        </div>
                    </SettingCard>

                    <SettingCard title="Accessibility" description="Adjust usability features" icon={<FaMobileAlt />}>
                        <ToggleSwitch label="Increase Font Size" checked={Boolean(settings.accessibility?.fontSizeIncrease)} onChange={(value) => handleToggle("accessibility", "fontSizeIncrease", value)} />
                        <ToggleSwitch label="High Contrast Mode" checked={Boolean(settings.accessibility?.highContrast)} onChange={(value) => handleToggle("accessibility", "highContrast", value)} />
                        <ToggleSwitch label="Voice Assistance" checked={Boolean(settings.accessibility?.voiceAssistance)} onChange={(value) => handleToggle("accessibility", "voiceAssistance", value)} />
                        <ToggleSwitch label="Text to Speech" checked={Boolean(settings.accessibility?.textToSpeech)} onChange={(value) => handleToggle("accessibility", "textToSpeech", value)} />
                        <ToggleSwitch label="Speech to Text" checked={Boolean(settings.accessibility?.speechToText)} onChange={(value) => handleToggle("accessibility", "speechToText", value)} />
                    </SettingCard>

                    <SettingCard title="Privacy & Security" description="Control account security and data sharing" icon={<FaShieldAlt />}>
                        <ToggleSwitch label="Enable Two Factor Authentication" checked={Boolean(settings.privacy?.twoFactorEnabled)} onChange={(value) => handleToggle("privacy", "twoFactorEnabled", value)} />
                        <ToggleSwitch label="Enable Fingerprint Login" checked={Boolean(settings.privacy?.fingerprintLogin)} onChange={(value) => handleToggle("privacy", "fingerprintLogin", value)} />
                        <ToggleSwitch label="Enable Face Login" checked={Boolean(settings.privacy?.faceLogin)} onChange={(value) => handleToggle("privacy", "faceLogin", value)} />
                        <ToggleSwitch label="Allow Data Sharing" checked={Boolean(settings.privacy?.allowDataSharing)} onChange={(value) => handleToggle("privacy", "allowDataSharing", value)} />
                        <div className="card-actions">
                            <button className="btn-secondary" onClick={handleDownloadHealthData}><FaDownload /> Download Health Data</button>
                            <button className="btn-danger" onClick={handleDeleteMedicalHistory}><FaTrashAlt /> Delete Medical History</button>
                        </div>
                    </SettingCard>

                    <SettingCard title="AI Preferences" description="Tune your prediction experience" icon={<FaStethoscope />}>
                        <ToggleSwitch label="Enable AI Disease Prediction" checked={Boolean(settings.aiPreferences?.enablePrediction)} onChange={(value) => handleToggle("aiPreferences", "enablePrediction", value)} />
                        <label className="slider-label">Confidence Level</label>
                        <input type="range" min="1" max="3" value={settings.aiPreferences?.confidenceLevel === "High" ? 3 : settings.aiPreferences?.confidenceLevel === "Medium" ? 2 : 1} onChange={(e) => handleToggle("aiPreferences", "confidenceLevel", e.target.value === "3" ? "High" : e.target.value === "2" ? "Medium" : "Low")} />
                        <ToggleSwitch label="Enable Symptom Reminder" checked={Boolean(settings.aiPreferences?.enableSymptomReminder)} onChange={(value) => handleToggle("aiPreferences", "enableSymptomReminder", value)} />
                        <ToggleSwitch label="Auto Save Prediction History" checked={Boolean(settings.aiPreferences?.autoSaveHistory)} onChange={(value) => handleToggle("aiPreferences", "autoSaveHistory", value)} />
                        <div className="field-grid">
                            <div className="field-group"><label>Preferred Hospital Location</label><input value={settings.aiPreferences?.preferredHospitalLocation || ""} onChange={(e) => handleToggle("aiPreferences", "preferredHospitalLocation", e.target.value)} /></div>
                            <div className="field-group"><label>Prediction Language</label><input value={settings.aiPreferences?.predictionLanguage || ""} onChange={(e) => handleToggle("aiPreferences", "predictionLanguage", e.target.value)} /></div>
                        </div>
                        <div className="field-group"><label>Explanation Level</label><select value={settings.aiPreferences?.explanationLevel || "Simple"} onChange={(e) => handleToggle("aiPreferences", "explanationLevel", e.target.value)}><option>Simple</option><option>Detailed</option><option>Medical</option></select></div>
                    </SettingCard>

                    <SettingCard title="Emergency Settings" description="Prepare for urgent situations" icon={<FaHeartbeat />}>
                        <div className="field-grid">
                            <div className="field-group"><label>Emergency Contact</label><input value={settings.emergency?.contactName || ""} onChange={(e) => handleToggle("emergency", "contactName", e.target.value)} /></div>
                            <div className="field-group"><label>Relationship</label><input value={settings.emergency?.relationship || ""} onChange={(e) => handleToggle("emergency", "relationship", e.target.value)} /></div>
                            <div className="field-group"><label>Phone Number</label><input value={settings.emergency?.phone || ""} onChange={(e) => handleToggle("emergency", "phone", e.target.value)} /></div>
                            <div className="field-group"><label>Blood Group</label><input value={settings.emergency?.bloodGroup || ""} onChange={(e) => handleToggle("emergency", "bloodGroup", e.target.value)} /></div>
                            <div className="field-group"><label>Known Allergies</label><input value={settings.emergency?.allergies || ""} onChange={(e) => handleToggle("emergency", "allergies", e.target.value)} /></div>
                            <div className="field-group"><label>Medical Conditions</label><input value={settings.emergency?.medicalConditions || ""} onChange={(e) => handleToggle("emergency", "medicalConditions", e.target.value)} /></div>
                            <div className="field-group"><label>Current Medications</label><input value={settings.emergency?.medications || ""} onChange={(e) => handleToggle("emergency", "medications", e.target.value)} /></div>
                            <div className="field-group"><label>Emergency Notes</label><input value={settings.emergency?.notes || ""} onChange={(e) => handleToggle("emergency", "notes", e.target.value)} /></div>
                        </div>
                        <ToggleSwitch label="Enable Location Sharing" checked={Boolean(settings.emergency?.locationSharing)} onChange={(value) => handleToggle("emergency", "locationSharing", value)} />
                        <ToggleSwitch label="SOS Button Enabled" checked={Boolean(settings.emergency?.sosEnabled)} onChange={(value) => handleToggle("emergency", "sosEnabled", value)} />
                    </SettingCard>

                    <SettingCard title="General Settings" description="Manage app experience preferences" icon={<FaBell />}>
                        <div className="field-grid">
                            <div className="field-group"><label>Date Format</label><select value={settings.general?.dateFormat || "DD/MM/YYYY"} onChange={(e) => handleToggle("general", "dateFormat", e.target.value)}><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></div>
                            <div className="field-group"><label>Time Format</label><select value={settings.general?.timeFormat || "24h"} onChange={(e) => handleToggle("general", "timeFormat", e.target.value)}><option>24h</option><option>12h</option></select></div>
                            <div className="field-group"><label>Units</label><select value={settings.general?.units || "Metric"} onChange={(e) => handleToggle("general", "units", e.target.value)}><option>Metric</option><option>Imperial</option></select></div>
                            <div className="field-group"><label>App Version</label><input value={settings.general?.appVersion || "1.0.0"} readOnly /></div>
                        </div>
                        <div className="card-actions">
                            <button className="btn-secondary" onClick={handleClearCache}>Clear Cache</button>
                            <button className="btn-secondary">Check for Updates</button>
                        </div>
                        <div className="card-actions secondary-actions">
                            <button className="btn-secondary">About App</button>
                            <button className="btn-secondary">Privacy Policy</button>
                            <button className="btn-secondary">Terms & Conditions</button>
                        </div>
                    </SettingCard>

                    <SettingCard title="Notification Preferences" description="Fine-tune how alerts reach you" icon={<FaBell />}>
                        <ToggleSwitch label="Notification Sound" checked={Boolean(settings.notifications?.sound)} onChange={(value) => handleToggle("notifications", "sound", value)} />
                        <ToggleSwitch label="Desktop Notifications" checked={Boolean(settings.notifications?.desktop)} onChange={(value) => handleToggle("notifications", "desktop", value)} />
                        <ToggleSwitch label="Email Notifications" checked={Boolean(settings.notifications?.email)} onChange={(value) => handleToggle("notifications", "email", value)} />
                        <ToggleSwitch label="SMS Notifications" checked={Boolean(settings.notifications?.sms)} onChange={(value) => handleToggle("notifications", "sms", value)} />
                        <ToggleSwitch label="Push Notifications" checked={Boolean(settings.notifications?.push)} onChange={(value) => handleToggle("notifications", "push", value)} />
                    </SettingCard>
                </div>
            </motion.div>
        </div>
    );
};

export default Settings;
