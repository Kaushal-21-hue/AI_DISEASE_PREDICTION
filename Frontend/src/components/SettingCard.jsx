import React from "react";

const SettingCard = ({ title, description, icon, children, className = "" }) => {
    return (
        <div className={`setting-card ${className}`}>
            <div className="setting-card__header">
                <div className="setting-card__icon">{icon}</div>
                <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                </div>
            </div>
            <div className="setting-card__body">{children}</div>
        </div>
    );
};

export default SettingCard;
