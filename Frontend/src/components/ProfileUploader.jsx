import React, { useState } from "react";

const ProfileUploader = ({ value, onChange }) => {
    const [preview, setPreview] = useState(value || "");

    const handleFile = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
            onChange(reader.result);
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="uploader">
            {preview ? <img src={preview} alt="Profile preview" className="avatar-preview" /> : <div className="avatar-placeholder">Upload</div>}
            <input type="file" accept="image/*" onChange={handleFile} />
            {preview ? <button type="button" className="link-btn" onClick={() => { setPreview(""); onChange(""); }}>Remove</button> : null}
        </div>
    );
};

export default ProfileUploader;
