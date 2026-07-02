import React, { useState, useEffect } from "react";
import "./Profile.css";

const Profile = () => {
    const [profile, setProfile] = useState({
        name: "Kaushal",
        email: "k1@gmail.com",
        role: "User",
        dob: "",
        language: "English",
    });

    const [photo, setPhoto] = useState(
        localStorage.getItem("profilePhoto") || ""
    );

    const [theme, setTheme] = useState(
        localStorage.getItem("theme") || "blue"
    );

    const [editing, setEditing] = useState(false);

    const lastLogin = {
        date: "20 June 2026",
        time: "09:45 AM",
        device: "Windows Desktop",
        browser: "Chrome",
    };

    useEffect(() => {
        document.body.className = theme;
        localStorage.setItem("theme", theme);
    }, [theme]);

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onloadend = () => {
            setPhoto(reader.result);
            localStorage.setItem("profilePhoto", reader.result);
        };

        reader.readAsDataURL(file);
    };

    const calculateAge = (dob) => {
        if (!dob) return "-";

        const birthDate = new Date(dob);
        const today = new Date();

        let age = today.getFullYear() - birthDate.getFullYear();

        const month = today.getMonth() - birthDate.getMonth();

        if (
            month < 0 ||
            (month === 0 && today.getDate() < birthDate.getDate())
        ) {
            age--;
        }

        return age;
    };

    const completionPercentage = () => {
        let completed = 0;

        if (photo) completed++;
        if (profile.name) completed++;
        if (profile.email) completed++;
        if (profile.dob) completed++;
        if (profile.language) completed++;

        return (completed / 5) * 100;
    };

    return (
        <div className="profile-container">
            <div className="profile-card">

                {/* Profile Header */}
                <div className="profile-header">
                    <img
                        src={
                            photo ||
                            "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                        }
                        alt="Profile"
                    />

                    <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                    />

                    <h2>{profile.name}</h2>
                    <p>{profile.role}</p>
                </div>

                {/* Personal Information */}
                <div className="profile-grid">

                    <div className="info-box">
                        <label>Full Name</label>

                        {editing ? (
                            <input
                                value={profile.name}
                                onChange={(e) =>
                                    setProfile({ ...profile, name: e.target.value })
                                }
                            />
                        ) : (
                            <p>{profile.name}</p>
                        )}
                    </div>

                    <div className="info-box">
                        <label>Email</label>

                        {editing ? (
                            <input
                                value={profile.email}
                                onChange={(e) =>
                                    setProfile({ ...profile, email: e.target.value })
                                }
                            />
                        ) : (
                            <p>{profile.email}</p>
                        )}
                    </div>

                    <div className="info-box">
                        <label>Role</label>
                        <p>{profile.role}</p>
                    </div>

                    <div className="info-box">
                        <label>Date of Birth</label>

                        {editing ? (
                            <input
                                type="date"
                                value={profile.dob}
                                onChange={(e) =>
                                    setProfile({ ...profile, dob: e.target.value })
                                }
                            />
                        ) : (
                            <p>{profile.dob || "-"}</p>
                        )}
                    </div>

                    <div className="info-box">
                        <label>Age</label>
                        <p>{calculateAge(profile.dob)} Years</p>
                    </div>

                    <div className="info-box">
                        <label>Language</label>

                        {editing ? (
                            <input
                                value={profile.language}
                                onChange={(e) =>
                                    setProfile({ ...profile, language: e.target.value })
                                }
                            />
                        ) : (
                            <p>{profile.language}</p>
                        )}
                    </div>

                    <div className="info-box">
                        <label>Last Login</label>
                        <p>
                            {lastLogin.date}
                            <br />
                            {lastLogin.time}
                        </p>
                    </div>

                    <div className="info-box">
                        <label>Device</label>
                        <p>{lastLogin.device}</p>
                    </div>

                    <div className="info-box">
                        <label>Browser</label>
                        <p>{lastLogin.browser}</p>
                    </div>

                </div>

                {/* Profile Completion */}
                <div className="progress-container">
                    <h3>
                        Profile Completion: {completionPercentage()}%
                    </h3>

                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${completionPercentage()}%`,
                            }}
                        ></div>
                    </div>
                </div>

                {/* Theme Selector */}
                <div className="theme-section">
                    <h3>Select Theme</h3>

                    <div className="theme-buttons">

                        <button
                            className="theme-btn blue"
                            onClick={() => setTheme("blue")}
                        ></button>

                        <button
                            className="theme-btn green"
                            onClick={() => setTheme("green")}
                        ></button>

                        <button
                            className="theme-btn purple"
                            onClick={() => setTheme("purple")}
                        ></button>

                        <button
                            className="theme-btn orange"
                            onClick={() => setTheme("orange")}
                        ></button>

                        <button
                            className="theme-btn dark"
                            onClick={() => setTheme("dark")}
                        ></button>

                    </div>
                </div>

                {/* Buttons */}
                <div className="button-group">

                    {!editing ? (
                        <button
                            className="edit-btn"
                            onClick={() => setEditing(true)}
                        >
                            Edit Profile
                        </button>
                    ) : (
                        <>
                            <button
                                className="edit-btn"
                                onClick={() => setEditing(false)}
                            >
                                Save
                            </button>

                            <button
                                className="cancel-btn"
                                onClick={() => setEditing(false)}
                            >
                                Cancel
                            </button>
                        </>
                    )}

                </div>

            </div>
        </div>
    );
};

export default Profile;