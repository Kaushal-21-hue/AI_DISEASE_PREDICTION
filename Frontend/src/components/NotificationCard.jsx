import React from "react";

const NotificationCard = ({ notification, onRead, onDelete }) => {
    return (
        <div className={`notification-card ${notification.read ? "read" : "unread"}`}>
            <div className="notification-card__main">
                <div className="notification-card__title-row">
                    <strong>{notification.title}</strong>
                    <span className={`priority-badge ${notification.priority?.toLowerCase()}`}>{notification.priority}</span>
                </div>
                <p>{notification.message}</p>
                <div className="notification-meta">
                    <span>{notification.category}</span>
                    <span>{new Date(notification.createdAt).toLocaleString()}</span>
                </div>
            </div>
            <div className="notification-card__actions">
                {!notification.read ? <button onClick={() => onRead(notification._id)}>Mark as Read</button> : null}
                <button onClick={() => onDelete(notification._id)}>Delete</button>
            </div>
        </div>
    );
};

export default NotificationCard;
