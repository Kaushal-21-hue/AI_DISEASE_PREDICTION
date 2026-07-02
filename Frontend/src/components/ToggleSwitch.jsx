import React from "react";

const ToggleSwitch = ({ checked, onChange, label }) => {
    return (
        <label className="toggle-row">
            <span>{label}</span>
            <button type="button" className={`switch ${checked ? "on" : "off"}`} onClick={() => onChange(!checked)}>
                <span className="switch-thumb" />
            </button>
        </label>
    );
};

export default ToggleSwitch;
