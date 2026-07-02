import React from "react";
import { Link } from "react-router-dom";
import { useNotifications } from "../context/NotificationContext";

const NotificationDropdown = () => {
    const { notifications, unreadCount } = useNotifications();

    return (
        <div className="notification-dropdown">
            <div className="dropdown-header">
                <strong>Notifications</strong>
                <span>{unreadCount} unread</span>
            </div>
            <div className="dropdown-list">
                {notifications.slice(0, 5).map((item) => (
                    <div key={item._id} className="dropdown-item">
                        <strong>{item.title}</strong>
                        <p>{item.message}</p>
                    </div>
                ))}
            </div>
            <Link to="/notifications" className="dropdown-link">See All</Link>
        </div>
    );
};

export default NotificationDropdown;
