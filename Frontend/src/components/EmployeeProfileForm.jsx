import React, { useMemo, useState } from "react";
import styles from "./EmployeeProfileForm.module.css";

const roleOptions = [
    "Software Engineer",
    "Product Manager",
    "UX Designer",
    "HR Manager",
    "Sales Executive",
    "Finance Analyst",
];

const todayString = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
};

const calculateAge = (dob) => {
    if (!dob) return "--";
    const birthDate = new Date(dob);
    const now = new Date();
    let age = now.getFullYear() - birthDate.getFullYear();
    const monthDiff = now.getMonth() - birthDate.getMonth();
    const dayDiff = now.getDate() - birthDate.getDate();

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
        age -= 1;
    }

    return age >= 0 ? age : "--";
};

const isEmailValid = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const acceptFileType = (fileName) => {
    return /\.(jpe?g|png)$/i.test(fileName);
};

const EmployeeProfileForm = () => {
    const [values, setValues] = useState({
        fullName: "",
        email: "",
        phone: "",
        dob: "",
        gender: "",
        role: "",
    });

    const [errors, setErrors] = useState({});
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const [statusMessage, setStatusMessage] = useState("");
    const [saved, setSaved] = useState(false);

    const age = useMemo(() => calculateAge(values.dob), [values.dob]);

    const validate = () => {
        const currentErrors = {};

        if (!values.fullName.trim()) {
            currentErrors.fullName = "Full name is required.";
        }

        if (!values.email.trim()) {
            currentErrors.email = "Email address is required.";
        } else if (!isEmailValid(values.email.trim())) {
            currentErrors.email = "Please enter a valid email address.";
        }

        if (!values.dob) {
            currentErrors.dob = "Date of birth is required.";
        } else if (new Date(values.dob) > new Date()) {
            currentErrors.dob = "Date of birth cannot be in the future.";
        }

        if (!values.role) {
            currentErrors.role = "Role / position is required.";
        }

        if (photo && !acceptFileType(photo.name)) {
            currentErrors.photo = "Photo must be a JPG, JPEG, or PNG file.";
        }

        setErrors(currentErrors);
        return Object.keys(currentErrors).length === 0;
    };

    const handleChange = (field) => (event) => {
        const newValue = event.target.value;
        setValues((prev) => ({ ...prev, [field]: newValue }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
        setStatusMessage("");
    };

    const handlePhotoChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!acceptFileType(file.name)) {
            setErrors((prev) => ({ ...prev, photo: "Photo must be a JPG, JPEG, or PNG file." }));
            return;
        }

        const previewUrl = URL.createObjectURL(file);
        setPhoto(file);
        setPhotoPreview(previewUrl);
        setErrors((prev) => ({ ...prev, photo: undefined }));
        setStatusMessage("");
    };

    const handleRemovePhoto = () => {
        setPhoto(null);
        setPhotoPreview("");
        setErrors((prev) => ({ ...prev, photo: undefined }));
    };

    const handleSave = (event) => {
        event.preventDefault();
        if (!validate()) return;

        setSaved(true);
        setStatusMessage("Profile saved successfully.");
    };

    const handleUpdate = (event) => {
        event.preventDefault();
        if (!validate()) return;

        setSaved(true);
        setStatusMessage("Profile updated successfully.");
    };

    const handleClear = () => {
        setValues({ fullName: "", email: "", phone: "", dob: "", gender: "", role: "" });
        setErrors({});
        setPhoto(null);
        setPhotoPreview("");
        setStatusMessage("");
        setSaved(false);
    };

    return (
        <div className={styles.pageWrapper}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <div>
                        <p className={styles.subtitle}>Profile</p>
                        <h1 className={styles.title}>
                            {values.fullName || "John Doe"}
                        </h1>
                        <p className={styles.meta}>
                            Age: {age === "--" ? "--" : age} • Role: {values.role || "Product Manager"}
                        </p>
                    </div>
                </div>

                <div className={styles.bodyGrid}>
                    <form className={styles.formSection} onSubmit={handleSave} noValidate>
                        <div className={styles.groupHeader}>Personal Information</div>

                        <div className={styles.fieldRow}>
                            <label className={styles.label} htmlFor="fullName">Full Name</label>
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                value={values.fullName}
                                onChange={handleChange("fullName")}
                                className={`${styles.input} ${errors.fullName ? styles.inputError : ""}`}
                                placeholder="Enter full name"
                            />
                            {errors.fullName && <span className={styles.errorText}>{errors.fullName}</span>}
                        </div>

                        <div className={styles.fieldRow}>
                            <label className={styles.label} htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={values.email}
                                onChange={handleChange("email")}
                                className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
                                placeholder="hello@company.com"
                            />
                            {errors.email && <span className={styles.errorText}>{errors.email}</span>}
                        </div>

                        <div className={styles.rowTwoColumns}>
                            <div className={styles.fieldRow}>
                                <label className={styles.label} htmlFor="phone">Phone Number</label>
                                <input
                                    id="phone"
                                    name="phone"
                                    type="text"
                                    value={values.phone}
                                    onChange={handleChange("phone")}
                                    className={styles.input}
                                    placeholder="(123) 456-7890"
                                />
                            </div>

                            <div className={styles.fieldRow}>
                                <label className={styles.label} htmlFor="dob">Date of Birth</label>
                                <input
                                    id="dob"
                                    name="dob"
                                    type="date"
                                    value={values.dob}
                                    max={todayString()}
                                    onChange={handleChange("dob")}
                                    className={`${styles.input} ${errors.dob ? styles.inputError : ""}`}
                                />
                                {errors.dob && <span className={styles.errorText}>{errors.dob}</span>}
                            </div>
                        </div>

                        <div className={styles.rowTwoColumns}>
                            <div className={styles.fieldRow}>
                                <label className={styles.label} htmlFor="gender">Gender</label>
                                <select
                                    id="gender"
                                    name="gender"
                                    value={values.gender}
                                    onChange={handleChange("gender")}
                                    className={styles.input}
                                >
                                    <option value="">Select gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className={styles.fieldRow}>
                                <label className={styles.label} htmlFor="role">Role / Position</label>
                                <select
                                    id="role"
                                    name="role"
                                    value={values.role}
                                    onChange={handleChange("role")}
                                    className={`${styles.input} ${errors.role ? styles.inputError : ""}`}
                                >
                                    <option value="">Select a role</option>
                                    {roleOptions.map((role) => (
                                        <option key={role} value={role}>{role}</option>
                                    ))}
                                </select>
                                {errors.role && <span className={styles.errorText}>{errors.role}</span>}
                            </div>
                        </div>

                        <div className={styles.groupHeader}>Profile Photo</div>
                        <div className={styles.photoUploadSection}>
                            <label htmlFor="photoUpload" className={styles.uploadButton}>
                                Upload Photo
                            </label>
                            <input
                                id="photoUpload"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png"
                                onChange={handlePhotoChange}
                                className={styles.hiddenInput}
                            />
                            {photoPreview && (
                                <button type="button" className={styles.removeButton} onClick={handleRemovePhoto}>
                                    Remove Photo
                                </button>
                            )}
                            {errors.photo && <span className={styles.errorText}>{errors.photo}</span>}
                        </div>

                        <div className={styles.actionRow}>
                            <button type="submit" className={styles.primaryButton} onClick={handleSave}>
                                Save Profile
                            </button>
                            <button type="button" className={styles.secondaryButton} onClick={handleUpdate}>
                                Update Profile
                            </button>
                            <button type="button" className={styles.ghostButton} onClick={handleClear}>
                                Clear Form
                            </button>
                        </div>

                        {statusMessage && <p className={styles.statusMessage}>{statusMessage}</p>}
                    </form>

                    <div className={styles.previewSection}>
                        <div className={styles.previewCard}>
                            <div className={styles.previewHeader}>
                                <p className={styles.previewTitle}>Profile Preview</p>
                                <span className={styles.previewBadge}>{saved ? "Saved" : "Draft"}</span>
                            </div>

                            <div className={styles.previewImageWrapper}>
                                {photoPreview ? (
                                    <img src={photoPreview} alt="Profile Preview" className={styles.profileImage} />
                                ) : (
                                    <div className={styles.placeholderBox}>
                                        <span>No photo uploaded</span>
                                    </div>
                                )}
                            </div>

                            <div className={styles.previewDetails}>
                                <h2>{values.fullName || "Jane Doe"}</h2>
                                <p>{values.role || "Position not selected"}</p>
                                <div className={styles.previewStats}>
                                    <div>
                                        <span className={styles.previewStatLabel}>Age</span>
                                        <strong>{age === "--" ? "--" : age}</strong>
                                    </div>
                                    <div>
                                        <span className={styles.previewStatLabel}>Gender</span>
                                        <strong>{values.gender || "Not set"}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeProfileForm;
