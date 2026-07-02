import React, { useEffect, useState } from "react";

const AppointmentSuccessToast = ({ open, message, onClose }) => {
    const [visible, setVisible] = useState(open);

    useEffect(() => {
        setVisible(open);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const t = setTimeout(() => {
            setVisible(false);
            onClose?.();
        }, 3000);
        return () => clearTimeout(t);
    }, [open, onClose]);

    if (!visible) return null;

    return (
        <div
            style={{
                position: "fixed",
                bottom: 18,
                right: 18,
                zIndex: 99999,
                background: "#dcfce7",
                border: "1px solid #22c55e",
                padding: 12,
                borderRadius: 12,
                color: "#166534",
                fontWeight: 800,
                boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
                maxWidth: 360,
            }}
        >
            {message || "Appointment booked successfully."}
        </div>
    );
};

export default AppointmentSuccessToast;

